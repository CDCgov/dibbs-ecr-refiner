# One-time bootstrap for the eCR Refiner demo deployment.
#
# Creates the resource group and the two user-assigned managed identities that
# GitHub Actions assumes through OIDC, with the role assignments each needs.
# Applied locally by a subscription Owner; everything else is applied by the
# deploy workflow from terraform/demo.

locals {
  state_container_scope = "${data.azurerm_storage_account.state.id}/blobServices/default/containers/ce-tfstate"

  # GitHub OIDC subject that may exchange a token for each identity. Deploys
  # run in the `demo` environment, which only allows the main branch. Pull
  # requests get a separate identity that cannot change anything.
  github_subjects = {
    deploy = "repo:${var.github_repository}:environment:${var.github_environment}"
    plan   = "repo:${var.github_repository}:pull_request"
  }

  # Reading shared resources the stack looks up by name, and the Key Vault
  # secrets Terraform passes to the container app.
  shared_read_assignments = {
    global_rg_reader  = { role = "Reader", scope = data.azurerm_resource_group.global.id }
    hub_rg_reader     = { role = "Reader", scope = data.azurerm_resource_group.hub.id }
    kv_global_secrets = { role = "Key Vault Secrets User", scope = data.azurerm_key_vault.global.id }
    kv_demo_secrets   = { role = "Key Vault Secrets User", scope = data.azurerm_key_vault.demo.id }
  }

  role_assignments = {
    deploy = merge(local.shared_read_assignments, {
      rg_contributor = { role = "Contributor", scope = azurerm_resource_group.refiner.id }
      # The stack owns both directions of its peering with the hub VNet.
      hub_vnet_network = { role = "Network Contributor", scope = data.azurerm_virtual_network.hub.id }
    })
    plan = merge(local.shared_read_assignments, {
      rg_reader = { role = "Reader", scope = azurerm_resource_group.refiner.id }
    })
  }

  # The state container is shared by every DIBBs product, so each identity's
  # role on it carries a condition that limits it to the blobs under this
  # project's prefix. Listing blob names is not restricted.
  #
  # Azure rejects a condition that names an action the role does not grant,
  # so each role lists only the blob actions it has.
  blob_action = "Microsoft.Storage/storageAccounts/blobServices/containers/blobs"

  state_roles = {
    deploy = {
      role    = "Storage Blob Data Contributor"
      actions = ["read", "write", "add/action", "delete"]
    }
    plan = {
      role    = "Storage Blob Data Reader"
      actions = ["read"]
    }
  }

  state_blob_clauses = {
    for name, state_role in local.state_roles : name => [
      for action in state_role.actions :
      action == "read"
      ? "!(ActionMatches{'${local.blob_action}/read'} AND NOT SubOperationMatches{'Blob.List'})"
      : "!(ActionMatches{'${local.blob_action}/${action}'})"
    ]
  }

  # (the action is not one of those above) OR (the blob is under the prefix)
  state_blob_conditions = {
    for name, clauses in local.state_blob_clauses :
    name => "((${join(" AND ", clauses)}) OR (@Resource[${local.blob_action}:path] StringStartsWith '${var.state_key_prefix}'))"
  }
}

resource "azurerm_resource_group" "refiner" {
  name     = var.resource_group_name
  location = var.location
  tags     = var.tags
}

resource "azurerm_user_assigned_identity" "github" {
  for_each = local.github_subjects

  name                = "${var.resource_group_name}-github-${each.key}"
  location            = azurerm_resource_group.refiner.location
  resource_group_name = azurerm_resource_group.refiner.name
  tags                = var.tags
}

resource "azurerm_federated_identity_credential" "github" {
  for_each = local.github_subjects

  name                      = "github-${each.key}"
  user_assigned_identity_id = azurerm_user_assigned_identity.github[each.key].id
  audience                  = ["api://AzureADTokenExchange"]
  issuer                    = "https://token.actions.githubusercontent.com"
  subject                   = each.value
}

resource "azurerm_role_assignment" "deploy" {
  for_each = local.role_assignments.deploy

  scope                = each.value.scope
  role_definition_name = each.value.role
  principal_id         = azurerm_user_assigned_identity.github["deploy"].principal_id
  principal_type       = "ServicePrincipal"
}

resource "azurerm_role_assignment" "plan" {
  for_each = local.role_assignments.plan

  scope                = each.value.scope
  role_definition_name = each.value.role
  principal_id         = azurerm_user_assigned_identity.github["plan"].principal_id
  principal_type       = "ServicePrincipal"
}

# Refreshing a container app or job calls `listSecrets`, which Reader does not
# include. The built-in roles that do can also operate the app, so `terraform plan`
# gets a role with only these two actions.
resource "azurerm_role_definition" "plan_refresh" {
  name        = "${var.resource_group_name}-terraform-plan"
  scope       = azurerm_resource_group.refiner.id
  description = "Lets terraform plan refresh the container app and job in ${var.resource_group_name}."

  permissions {
    actions = [
      "Microsoft.App/containerApps/listSecrets/action",
      "Microsoft.App/jobs/listSecrets/action",
    ]
  }

  assignable_scopes = [azurerm_resource_group.refiner.id]
}

resource "azurerm_role_assignment" "plan_refresh" {
  scope              = azurerm_resource_group.refiner.id
  role_definition_id = azurerm_role_definition.plan_refresh.role_definition_resource_id
  principal_id       = azurerm_user_assigned_identity.github["plan"].principal_id
  principal_type     = "ServicePrincipal"
}

resource "azurerm_role_assignment" "state" {
  for_each = local.state_roles

  scope                = local.state_container_scope
  role_definition_name = each.value.role
  principal_id         = azurerm_user_assigned_identity.github[each.key].principal_id
  principal_type       = "ServicePrincipal"
  condition            = local.state_blob_conditions[each.key]
  condition_version    = "2.0"
}
