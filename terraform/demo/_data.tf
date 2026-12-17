# Created by terraform/bootstrap.
data "azurerm_resource_group" "refiner" {
  name = var.resource_group_name
}

# Shared platform resources managed in skylight-hq/dibbs-tf-envs.
data "azurerm_resource_group" "global" {
  name = "skylight-dibbs-global"
}

data "azurerm_virtual_network" "hub" {
  name                = "dibbs-global-demo-hub-network"
  resource_group_name = "dibbs-global-demo"
}

# The `refiner` database on this server is also managed in dibbs-tf-envs.
data "azurerm_postgresql_flexible_server" "global" {
  name                = "dibbs-global-postgres"
  resource_group_name = data.azurerm_resource_group.global.name
}

data "azurerm_key_vault" "global" {
  name                = "skylightdibbsglobalkv"
  resource_group_name = data.azurerm_resource_group.global.name
}

data "azurerm_key_vault" "demo" {
  name                = "skylightdibbsdemokv"
  resource_group_name = data.azurerm_resource_group.global.name
}

locals {
  global_secret_names = {
    db_user            = "ecr-refiner-demo-db-user"
    db_password        = "ecr-refiner-demo-db-password"
    entra_tenant_id    = "ecr-refiner-demo-azuread-tenant-id"
    auth_client_id     = "ecr-refiner-demo-client-id"
    auth_client_secret = "ecr-refiner-demo-client-secret"
  }

  demo_secret_names = {
    session_secret_key = "ecr-refiner-auth-secret"
  }
}

data "azurerm_key_vault_secret" "global" {
  for_each = local.global_secret_names

  name         = each.value
  key_vault_id = data.azurerm_key_vault.global.id
}

data "azurerm_key_vault_secret" "demo" {
  for_each = local.demo_secret_names

  name         = each.value
  key_vault_id = data.azurerm_key_vault.demo.id
}

data "aws_caller_identity" "current" {}
