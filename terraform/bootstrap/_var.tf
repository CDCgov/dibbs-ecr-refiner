variable "subscription_id" {
  description = "Azure subscription that hosts the DIBBs demo environments (\"CDC - DIBBs\")."
  type        = string
  default     = "6848426c-8ca8-4832-b493-fed851be1f95"
}

variable "location" {
  description = "Azure region for the eCR Refiner resource group."
  type        = string
  default     = "eastus"
}

variable "resource_group_name" {
  description = "Resource group that holds every eCR Refiner Azure resource."
  type        = string
  default     = "dibbs-refiner"
}

variable "github_repository" {
  description = "GitHub repository (owner/name) allowed to plan and deploy via OIDC."
  type        = string
  default     = "CDCgov/dibbs-ecr-refiner"
}

variable "github_environment" {
  description = "GitHub Actions environment used by the deploy job."
  type        = string
  default     = "demo"
}

variable "state_key_prefix" {
  description = "Blob path prefix in the shared state container that the GitHub identities may access."
  type        = string
  default     = "ecr-refiner/"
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

variable "aws_region" {
  description = "AWS region of the demo configuration bucket."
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

variable "aws_name_prefix" {
  description = "Name prefix for the AWS roles and policies created here."
  type        = string
  default     = "dibbs-refiner-demo"
}

variable "config_bucket_prefix" {
  description = "Name prefix of the S3 buckets that hold activated configurations for the demo."
  type        = string
  default     = "demo-dibbs-er-"
}

variable "config_bucket_kms_key_id" {
  description = "ID of the KMS key that encrypts the demo configuration bucket."
  type        = string
  default     = "1c8a48f6-51fe-46d9-bd45-13531c4469e4"
}

variable "app_iam_user" {
  description = "IAM user whose access key the application uses to reach S3 from Azure. Managed in terraform/demo."
  type        = string
  default     = "demo-dibbs-er-s3-viewer"
}

variable "app_iam_policy" {
  description = "IAM policy attached to the application's IAM user. Managed in terraform/demo."
  type        = string
  default     = "demo-dibbs-er-s3-viewer-access"
}
