output "resource_group_name" {
  description = "Resource group for terraform/demo."
  value       = azurerm_resource_group.refiner.name
}

output "azure_deploy_client_id" {
  description = "Set as the AZURE_CLIENT_ID repository variable in GitHub."
  value       = azurerm_user_assigned_identity.github["deploy"].client_id
}

output "azure_plan_client_id" {
  description = "Set as the AZURE_PLAN_CLIENT_ID repository variable in GitHub."
  value       = azurerm_user_assigned_identity.github["plan"].client_id
}

output "tenant_id" {
  description = "Set as the AZURE_TENANT_ID repository variable in GitHub."
  value       = data.azurerm_client_config.current.tenant_id
}

output "subscription_id" {
  description = "Set as the AZURE_SUBSCRIPTION_ID repository variable in GitHub."
  value       = var.subscription_id
}

output "aws_region" {
  description = "Set as the AWS_REGION repository variable in GitHub."
  value       = var.aws_region
}

output "aws_deploy_role_arn" {
  description = "Set as the AWS_DEPLOY_ROLE_ARN repository secret in GitHub."
  value       = aws_iam_role.github["deploy"].arn
}

output "aws_plan_role_arn" {
  description = "Set as the AWS_PLAN_ROLE_ARN repository secret in GitHub."
  value       = aws_iam_role.github["plan"].arn
}

output "app_permissions_boundary_arn" {
  description = "Permissions boundary that terraform/demo sets on the application's IAM user."
  value       = aws_iam_policy.app_boundary.arn
}
