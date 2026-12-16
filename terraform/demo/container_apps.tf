locals {
  public_url = "https://${var.hostname}"

  db_host = data.azurerm_postgresql_flexible_server.global.fqdn
  db_user = data.azurerm_key_vault_secret.global["db_user"].value

  # The server and the ops container both take the password separately
  # (DB_PASSWORD), so it is not part of the URL.
  db_url = "postgres://${local.db_user}@${local.db_host}:5432/${var.database_name}?sslmode=require"

  entra_tenant_id = data.azurerm_key_vault_secret.global["entra_tenant_id"].value

  # Values injected through Container Apps secrets rather than plain env vars.
  secrets = {
    db-url                = local.db_url
    db-password           = data.azurerm_key_vault_secret.global["db_password"].value
    session-secret-key    = data.azurerm_key_vault_secret.demo["session_secret_key"].value
    auth-client-secret    = data.azurerm_key_vault_secret.global["auth_client_secret"].value
    aws-secret-access-key = aws_iam_access_key.app.secret
  }

  # The application runs in Azure but stores activated configurations in S3.
  # With ENV=demo it reads static credentials instead of assuming a role.
  storage_env = {
    ENV               = "demo"
    AWS_REGION        = var.aws_region
    AWS_ACCESS_KEY_ID = aws_iam_access_key.app.id
    S3_ENDPOINT_URL   = "https://s3.amazonaws.com"
    S3_BUCKET_CONFIG  = aws_s3_bucket.config.bucket
  }

  # env var name => container app secret name
  storage_secret_env = {
    DB_URL                = "db-url"
    DB_PASSWORD           = "db-password"
    AWS_SECRET_ACCESS_KEY = "aws-secret-access-key"
  }

  refiner_env = merge(local.storage_env, {
    # Ingress routes on the container app's own FQDN, so the public hostname
    # never reaches the server in the Host header. This is what the OIDC
    # redirect URI is built from.
    APP_BASE_URL   = local.public_url
    AUTH_PROVIDER  = var.auth_provider
    AUTH_CLIENT_ID = data.azurerm_key_vault_secret.global["auth_client_id"].value
    AUTH_ISSUER    = "https://login.microsoftonline.com/${local.entra_tenant_id}/v2.0"
  })

  refiner_secret_env = merge(local.storage_secret_env, {
    SESSION_SECRET_KEY = "session-secret-key"
    AUTH_CLIENT_SECRET = "auth-client-secret"
  })
}

resource "azurerm_log_analytics_workspace" "refiner" {
  name                = "${var.resource_group_name}-logs"
  location            = var.location
  resource_group_name = data.azurerm_resource_group.refiner.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
  daily_quota_gb      = 5
  tags                = var.tags
}

resource "azurerm_container_app_environment" "refiner" {
  name                               = "${var.resource_group_name}-env"
  location                           = var.location
  resource_group_name                = data.azurerm_resource_group.refiner.name
  logs_destination                   = "log-analytics"
  log_analytics_workspace_id         = azurerm_log_analytics_workspace.refiner.id
  infrastructure_subnet_id           = azurerm_subnet.aca.id
  infrastructure_resource_group_name = "${var.resource_group_name}-env-infra"
  internal_load_balancer_enabled     = true
  tags                               = var.tags

  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
}

resource "azurerm_container_app" "refiner" {
  name                         = "refiner"
  container_app_environment_id = azurerm_container_app_environment.refiner.id
  resource_group_name          = data.azurerm_resource_group.refiner.name
  revision_mode                = "Single"
  workload_profile_name        = "Consumption"
  tags                         = var.tags

  template {
    min_replicas = 1
    max_replicas = 1

    container {
      name   = "refiner"
      image  = var.image
      cpu    = var.cpu
      memory = var.memory

      dynamic "env" {
        for_each = local.refiner_env

        content {
          name  = env.key
          value = env.value
        }
      }

      dynamic "env" {
        for_each = local.refiner_secret_env

        content {
          name        = env.key
          secret_name = env.value
        }
      }

      # Startup and liveness use the static client at `/`, not the health
      # check: the shared PostgreSQL server is stopped overnight to save cost,
      # and /api/healthcheck returns 503 while it is down. Probing it here
      # would restart the container all night.
      startup_probe {
        transport               = "HTTP"
        port                    = 8080
        path                    = "/"
        interval_seconds        = 10
        timeout                 = 5
        failure_count_threshold = 30
      }

      liveness_probe {
        transport               = "HTTP"
        port                    = 8080
        path                    = "/"
        initial_delay           = 30
        interval_seconds        = 30
        timeout                 = 5
        failure_count_threshold = 3
      }

      # Readiness does check the database, so a revision only takes traffic
      # once it can serve requests.
      readiness_probe {
        transport               = "HTTP"
        port                    = 8080
        path                    = "/api/healthcheck"
        interval_seconds        = 10
        timeout                 = 5
        failure_count_threshold = 3
        success_count_threshold = 1
      }
    }
  }

  # "external" here means reachable from outside the environment, i.e. from
  # the peered hub VNet. The environment itself has an internal load balancer,
  # so nothing is exposed to the internet except through the hub Application
  # Gateway, which terminates TLS and forwards plain HTTP.
  ingress {
    external_enabled           = true
    target_port                = 8080
    transport                  = "auto"
    allow_insecure_connections = true

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  dynamic "secret" {
    for_each = local.secrets

    content {
      name  = secret.key
      value = secret.value
    }
  }
}

# Runs migrations, loads condition data and regenerates the active
# configuration files in S3 (`prepare-db` in ops/entrypoint.sh). It only runs
# when started by hand:
#
#   az containerapp job start -g dibbs-refiner -n refiner-ops
resource "azurerm_container_app_job" "ops" {
  name                         = "refiner-ops"
  location                     = var.location
  container_app_environment_id = azurerm_container_app_environment.refiner.id
  resource_group_name          = data.azurerm_resource_group.refiner.name
  workload_profile_name        = "Consumption"
  replica_timeout_in_seconds   = 1800
  replica_retry_limit          = 0
  tags                         = var.tags

  manual_trigger_config {
    parallelism              = 1
    replica_completion_count = 1
  }

  template {
    container {
      name   = "ops"
      image  = var.ops_image
      cpu    = 0.5
      memory = "1Gi"
      args   = ["prepare-db"]

      dynamic "env" {
        for_each = local.storage_env

        content {
          name  = env.key
          value = env.value
        }
      }

      dynamic "env" {
        for_each = local.storage_secret_env

        content {
          name        = env.key
          secret_name = env.value
        }
      }
    }
  }

  dynamic "secret" {
    for_each = { for name, value in local.secrets : name => value if contains(values(local.storage_secret_env), name) }

    content {
      name  = secret.key
      value = secret.value
    }
  }
}
