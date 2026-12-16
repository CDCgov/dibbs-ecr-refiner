output "refiner_fqdn" {
  description = "Private FQDN the hub Application Gateway uses as the backend for refiner.dibbs.tools."
  value       = azurerm_container_app.refiner.ingress[0].fqdn
}

# The deploy workflow reads these back so that a run triggered by an
# infrastructure change redeploys whatever is already live.
output "image" {
  description = "Application image currently deployed."
  value       = var.image
}

output "ops_image" {
  description = "Ops image currently deployed."
  value       = var.ops_image
}

output "resource_group_name" {
  description = "Resource group that holds the Azure resources."
  value       = data.azurerm_resource_group.refiner.name
}

output "config_bucket_name" {
  description = "S3 bucket that holds activated configurations."
  value       = aws_s3_bucket.config.bucket
}
