variable "subscription_id" {
  description = "Azure subscription that hosts the DIBBs demo environments (\"CDC - DIBBs\")."
  type        = string
  default     = "6848426c-8ca8-4832-b493-fed851be1f95"
}

variable "location" {
  description = "Azure region."
  type        = string
  default     = "eastus"
}

variable "resource_group_name" {
  description = "Resource group created by terraform/bootstrap. Also the name prefix of every Azure resource here."
  type        = string
  default     = "dibbs-refiner"
}

variable "tags" {
  description = "Tags applied to every Azure resource."
  type        = map(string)
  default = {
    project    = "ecr-refiner"
    owner      = "skylight"
    managed_by = "terraform"
    source     = "CDCgov/dibbs-ecr-refiner"
  }
}

variable "hostname" {
  description = "Public hostname the hub Application Gateway serves the application on."
  type        = string
  default     = "refiner.dibbs.tools"
}

variable "address_space" {
  description = "Address space of the eCR Refiner VNet. Must not overlap other spokes peered to the hub (10.30.0.0/24 hub, 10.30.1.0/24 ecr-viewer, 10.30.2.0/24 the previous ecr-refiner stack, 10.30.3.0/24 query-connector, 10.30.4.0/24 record-linker)."
  type        = list(string)
  default     = ["10.30.5.0/24"]
}

variable "aca_subnet_prefix" {
  description = "Subnet delegated to the Container Apps environment."
  type        = string
  default     = "10.30.5.0/25"
}

variable "image" {
  description = "Application image, pinned by digest, e.g. ghcr.io/cdcgov/dibbs-ecr-refiner/refiner@sha256:..."
  type        = string
}

variable "ops_image" {
  description = "Ops image (migrations and seeding) matching the application image, pinned by digest, e.g. ghcr.io/cdcgov/dibbs-ecr-refiner/ops@sha256:..."
  type        = string
}

variable "cpu" {
  description = "vCPU for the application container. Container Apps only accepts fixed CPU and memory pairs (0.25/0.5Gi, 0.5/1Gi, 0.75/1.5Gi, 1/2Gi, ...)."
  type        = number
  default     = 0.75
}

variable "memory" {
  description = "Memory for the application container. Must pair with `cpu`."
  type        = string
  default     = "1.5Gi"
}

variable "database_name" {
  description = "Database on the shared PostgreSQL server."
  type        = string
  default     = "refiner"
}

variable "auth_provider" {
  description = "OIDC provider the application signs users in with."
  type        = string
  default     = "microsoft-entra-id"
}

variable "aws_region" {
  description = "AWS region of the configuration bucket."
  type        = string
  default     = "us-east-1"
}

variable "aws_tags" {
  description = "Tags applied to every AWS resource."
  type        = map(string)
  default = {
    owner       = "skylight"
    environment = "demo"
    project     = "dibbs-ecr-refiner"
  }
}

variable "config_bucket_name" {
  description = "S3 bucket that holds activated configurations. The bucket predates this stack and was imported, so its name is fixed."
  type        = string
  default     = "demo-dibbs-er-opwqnl7s"
}

variable "app_iam_name" {
  description = "Name of the IAM user the application reaches S3 with, and the prefix of its policy name. Imported, so the name is fixed."
  type        = string
  default     = "demo-dibbs-er-s3-viewer"
}

variable "app_permissions_boundary_name" {
  description = "Permissions boundary policy created by terraform/bootstrap for the application's IAM user."
  type        = string
  default     = "dibbs-refiner-demo-app-boundary"
}
