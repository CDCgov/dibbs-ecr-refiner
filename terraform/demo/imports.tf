# The configuration bucket and the application's IAM user were created from
# skylight-hq/dibbs-tf-envs (demo/ecr-refiner), which has stopped tracking
# them. These blocks adopt them on the first apply. Delete this file once that
# apply has succeeded.

import {
  to = aws_kms_key.config
  id = "1c8a48f6-51fe-46d9-bd45-13531c4469e4"
}

import {
  to = aws_s3_bucket.config
  id = var.config_bucket_name
}

import {
  to = aws_s3_bucket_public_access_block.config
  id = var.config_bucket_name
}

import {
  to = aws_s3_bucket_server_side_encryption_configuration.config
  id = var.config_bucket_name
}

import {
  to = aws_s3_bucket_versioning.config
  id = var.config_bucket_name
}

import {
  to = aws_s3_bucket_lifecycle_configuration.config
  id = var.config_bucket_name
}

import {
  to = aws_iam_user.app
  id = var.app_iam_name
}

import {
  to = aws_iam_policy.app
  id = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${local.app_policy_name}"
}

import {
  to = aws_iam_user_policy_attachment.app
  id = "${var.app_iam_name}/arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${local.app_policy_name}"
}
