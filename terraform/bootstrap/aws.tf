# AWS roles that GitHub Actions assumes through OIDC to manage the demo's S3
# configuration bucket and the IAM user the application reaches it with. Those
# resources themselves live in terraform/demo.
#
# Neither role can read or delete objects, delete the bucket, or schedule the
# KMS key for deletion. Recreating the bucket is a manual job on purpose.

locals {
  aws_account_id = data.aws_caller_identity.current.account_id

  config_bucket_arn  = "arn:aws:s3:::${var.config_bucket_prefix}*"
  config_kms_key_arn = "arn:aws:kms:${var.aws_region}:${local.aws_account_id}:key/${var.config_bucket_kms_key_id}"
  app_user_arn       = "arn:aws:iam::${local.aws_account_id}:user/${var.app_iam_user}"
  app_policy_arn     = "arn:aws:iam::${local.aws_account_id}:policy/${var.app_iam_policy}"
}

data "aws_iam_policy_document" "github_assume_role" {
  for_each = local.github_subjects

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = [each.value]
    }
  }
}

resource "aws_iam_role" "github" {
  for_each = local.github_subjects

  name               = "${var.aws_name_prefix}-github-${each.key}"
  description        = "Assumed by GitHub Actions in ${var.github_repository} to ${each.key} the eCR Refiner demo"
  assume_role_policy = data.aws_iam_policy_document.github_assume_role[each.key].json
}

# The most the application's IAM user can ever be allowed to do, whatever its
# attached policy says. The deploy role can edit that policy and create access
# keys for the user, so without this boundary it could grant itself anything.
# It can attach this boundary but has no permission to remove it.
data "aws_iam_policy_document" "app_boundary" {
  statement {
    sid = "ConfigurationBucket"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:ListBucket",
    ]
    resources = [
      local.config_bucket_arn,
      "${local.config_bucket_arn}/*",
    ]
  }

  statement {
    sid = "ConfigurationBucketKey"
    actions = [
      "kms:GenerateDataKey",
      "kms:Decrypt",
    ]
    resources = [local.config_kms_key_arn]
  }
}

resource "aws_iam_policy" "app_boundary" {
  name        = "${var.aws_name_prefix}-app-boundary"
  description = "Permissions boundary for the eCR Refiner demo application's IAM user"
  policy      = data.aws_iam_policy_document.app_boundary.json
}

# Read-only: enough for `terraform plan` to refresh the AWS resources in
# terraform/demo. Bucket-level reads only, no object access.
data "aws_iam_policy_document" "plan" {
  statement {
    sid = "ReadBucketConfiguration"
    actions = [
      "s3:Get*",
      "s3:ListBucket",
    ]
    resources = [local.config_bucket_arn]
  }

  statement {
    sid = "ReadBucketKey"
    actions = [
      "kms:DescribeKey",
      "kms:GetKeyPolicy",
      "kms:GetKeyRotationStatus",
      "kms:ListResourceTags",
    ]
    resources = [local.config_kms_key_arn]
  }

  statement {
    sid = "ReadApplicationUser"
    actions = [
      "iam:GetUser",
      "iam:ListUserTags",
      "iam:ListAccessKeys",
      "iam:ListAttachedUserPolicies",
    ]
    resources = [local.app_user_arn]
  }

  statement {
    sid = "ReadApplicationPolicy"
    actions = [
      "iam:GetPolicy",
      "iam:GetPolicyVersion",
      "iam:ListPolicyVersions",
    ]
    resources = [
      local.app_policy_arn,
      aws_iam_policy.app_boundary.arn,
    ]
  }

  # Lets pull request plans of this root show whether it has drifted.
  statement {
    sid = "ReadBootstrapRoles"
    actions = [
      "iam:GetRole",
      "iam:ListRolePolicies",
      "iam:ListAttachedRolePolicies",
      "iam:GetPolicy",
      "iam:GetPolicyVersion",
      "iam:ListPolicyVersions",
    ]
    resources = [
      "arn:aws:iam::${local.aws_account_id}:role/${var.aws_name_prefix}-github-*",
      "arn:aws:iam::${local.aws_account_id}:policy/${var.aws_name_prefix}-github-*",
    ]
  }

  statement {
    sid = "ReadGitHubOidcProvider"
    actions = [
      "iam:ListOpenIDConnectProviders",
      "iam:GetOpenIDConnectProvider",
    ]
    resources = ["*"]
  }
}

# Everything the plan role can read, plus the changes terraform/demo makes.
data "aws_iam_policy_document" "deploy" {
  source_policy_documents = [data.aws_iam_policy_document.plan.json]

  statement {
    sid = "ConfigureBucket"
    actions = [
      "s3:PutBucket*",
      "s3:PutEncryptionConfiguration",
      "s3:PutLifecycleConfiguration",
    ]
    resources = [local.config_bucket_arn]
  }

  statement {
    sid = "ConfigureBucketKey"
    actions = [
      "kms:EnableKeyRotation",
      "kms:TagResource",
      "kms:UntagResource",
      "kms:UpdateKeyDescription",
    ]
    resources = [local.config_kms_key_arn]
  }

  statement {
    sid = "ManageApplicationUser"
    actions = [
      "iam:TagUser",
      "iam:UntagUser",
      "iam:CreateAccessKey",
      "iam:UpdateAccessKey",
      "iam:DeleteAccessKey",
    ]
    resources = [local.app_user_arn]
  }

  statement {
    sid = "AttachOnlyTheApplicationPolicy"
    actions = [
      "iam:AttachUserPolicy",
      "iam:DetachUserPolicy",
    ]
    resources = [local.app_user_arn]

    condition {
      test     = "ArnEquals"
      variable = "iam:PolicyARN"
      values   = [local.app_policy_arn]
    }
  }

  statement {
    sid       = "SetOnlyThisPermissionsBoundary"
    actions   = ["iam:PutUserPermissionsBoundary"]
    resources = [local.app_user_arn]

    condition {
      test     = "ArnEquals"
      variable = "iam:PermissionsBoundary"
      values   = [aws_iam_policy.app_boundary.arn]
    }
  }

  statement {
    sid = "ManageApplicationPolicy"
    actions = [
      "iam:CreatePolicyVersion",
      "iam:DeletePolicyVersion",
      "iam:TagPolicy",
      "iam:UntagPolicy",
    ]
    resources = [local.app_policy_arn]
  }
}

resource "aws_iam_policy" "github" {
  for_each = {
    deploy = data.aws_iam_policy_document.deploy.json
    plan   = data.aws_iam_policy_document.plan.json
  }

  name        = "${var.aws_name_prefix}-github-${each.key}"
  description = "Lets GitHub Actions ${each.key} the eCR Refiner demo's AWS resources"
  policy      = each.value
}

resource "aws_iam_role_policy_attachment" "github" {
  for_each = local.github_subjects

  role       = aws_iam_role.github[each.key].name
  policy_arn = aws_iam_policy.github[each.key].arn
}
