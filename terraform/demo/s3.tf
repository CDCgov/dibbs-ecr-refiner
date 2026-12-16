# The application stores activated configurations in S3 even though this demo
# runs in Azure, because the Lambda that refines live traffic in production
# reads them from there.
#
# Everything here except the access key predates this stack (it was created
# from skylight-hq/dibbs-tf-envs) and was imported; see imports.tf.

locals {
  app_policy_name = "${var.app_iam_name}-access"
}

resource "aws_kms_key" "config" {
  # Uses the default key policy, which delegates access to IAM in this account.
  enable_key_rotation = true

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket" "config" {
  # Holds demo configuration only: no event notifications, cross-region
  # replication or access logging, which would each need more infrastructure.
  bucket        = var.config_bucket_name
  force_destroy = false

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_public_access_block" "config" {
  bucket                  = aws_s3_bucket.config.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "config" {
  bucket = aws_s3_bucket.config.bucket

  rule {
    apply_server_side_encryption_by_default {
      kms_master_key_id = aws_kms_key.config.arn
      sse_algorithm     = "aws:kms"
    }
  }
}

resource "aws_s3_bucket_versioning" "config" {
  bucket = aws_s3_bucket.config.id

  versioning_configuration {
    status = "Enabled"
  }
}

# Keep noncurrent versions long enough to recover from a bad write, then
# expire them so versioning doesn't grow the bucket without bound.
resource "aws_s3_bucket_lifecycle_configuration" "config" {
  bucket = aws_s3_bucket.config.id

  rule {
    id     = "expire-noncurrent-versions"
    status = "Enabled"

    filter {}

    noncurrent_version_expiration {
      noncurrent_days = 30
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }

  depends_on = [aws_s3_bucket_versioning.config]
}

resource "aws_iam_user" "app" {
  # The application runs in Azure and needs a static access key; it can't use
  # SSO or assume a role.
  name = var.app_iam_name

  # Caps what this user can do whatever its policy says. CI can attach this
  # boundary but not remove it (see terraform/bootstrap/aws.tf).
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.app_permissions_boundary_name}"
}

resource "aws_iam_policy" "app" {
  name        = local.app_policy_name
  description = "Allow S3 access to ecr_refiner bucket"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:ListBucket",
          "s3:PutObject",
          # The ops container's regenerate-active-configs command removes its
          # maintenance.lock object when it finishes.
          "s3:DeleteObject",
          "kms:GenerateDataKey",
          "kms:Decrypt"
        ]
        Resource = [
          aws_s3_bucket.config.arn,
          "${aws_s3_bucket.config.arn}/*",
          aws_kms_key.config.arn
        ]
      }
    ]
  })
}

resource "aws_iam_user_policy_attachment" "app" {
  # A single service user scoped to one bucket; a group would add indirection
  # without reducing access.
  user       = aws_iam_user.app.name
  policy_arn = aws_iam_policy.app.arn
}

# Not imported: an existing key's secret can't be read back. The previous
# stack keeps its own key for this user until it is torn down.
resource "aws_iam_access_key" "app" {
  user = aws_iam_user.app.name
}
