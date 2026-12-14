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

  # The state container is shared by every DIBBs product. This condition lets
  # an identity read, write and delete only the blobs under this project's
  # prefix. Listing blob names is not restricted.
  state_blob_condition = <<-EOT
    (
     (
      !(ActionMatches{'Microsoft.Storage/storageAccounts/blobServices/containers/blobs/read'} AND NOT SubOperationMatches{'Blob.List'})
      AND
      !(ActionMatches{'Microsoft.Storage/storageAccounts/blobServices/containers/blobs/write'})
      AND
      !(ActionMatches{'Microsoft.Storage/storageAccounts/blobServices/containers/blobs/add/action'})
      AND
      !(ActionMatches{'Microsoft.Storage/storageAccounts/blobServices/containers/blobs/delete'})
     )
     OR
     (
      @Resource[Microsoft.Storage/storageAccounts/blobServices/containers/blobs:path] StringStartsWith '${var.state_key_prefix}'
     )
    )
  EOT

  state_roles = {
    deploy = "Storage Blob Data Contributor"
    plan   = "Storage Blob Data Reader"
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

resource "azurerm_role_assignment" "state" {
  for_each = local.state_roles

  scope                = local.state_container_scope
  role_definition_name = each.value
  principal_id         = azurerm_user_assigned_identity.github[each.key].principal_id
  principal_type       = "ServicePrincipal"
  condition            = local.state_blob_condition
  condition_version    = "2.0"
}
