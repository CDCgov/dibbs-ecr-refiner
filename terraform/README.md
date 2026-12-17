# eCR Refiner demo deployment

This directory defines the demo instance of the eCR Refiner, https://refiner.dibbs.tools. It runs on Azure Container Apps in Skylight's "CDC - DIBBs" subscription and stores activated configurations in an S3 bucket in Skylight's AWS account, because that is where the Lambda reads them from in a real deployment.

It does not describe how the Refiner is deployed in production. APHL deploys the images to AIMS with its own tooling.

## Layout

| Path | Applied by | Purpose |
| --- | --- | --- |
| `terraform/bootstrap` | A subscription Owner with AWS admin access, by hand | Resource group `dibbs-refiner`, the two managed identities and two AWS roles that GitHub Actions assumes through OIDC, and the permissions boundary for the application's IAM user |
| `terraform/demo` | The `Deploy to demo` workflow | VNet peered to the dibbs.tools hub, Container Apps environment, the `refiner` container app, the `refiner-ops` job, and the AWS configuration bucket, its KMS key and the application's IAM user and access key |

Shared platform resources are **not** managed here. They live in [skylight-hq/dibbs-tf-envs](https://github.com/skylight-hq/dibbs-tf-envs):

- `global/`: the `dibbs-global-postgres` flexible server and its `refiner` database, the `skylightdibbsglobalkv` and `skylightdibbsdemokv` Key Vaults, and the Terraform state storage account.
- `demo/global`: the `dibbs.tools` DNS zone, the hub VNet and the hub Application Gateway that terminates TLS for `refiner.dibbs.tools` and forwards to this stack's `refiner` container app by its private FQDN.
- `demo/entra`: the Entra ID application users sign in with.

The contract between the two is small. The hub gateway looks up the container app `refiner` in resource group `dibbs-refiner` and uses its FQDN as the backend. This stack links the private DNS zone of its Container Apps environment to the hub VNet so the gateway can resolve that name, and owns both directions of the VNet peering.

## Identities

Each cloud has two identities, both defined in `terraform/bootstrap`:

| Identity | Who can use it | What it can do |
| --- | --- | --- |
| deploy | Jobs in the `demo` GitHub environment, which only allows the `main` branch | Apply `terraform/demo` |
| plan | Pull requests from branches in this repository | Read only, enough for `terraform plan` |

Neither AWS role can read or delete objects in the configuration bucket, delete the bucket, or schedule its KMS key for deletion.

## Secrets

All runtime configuration comes from Key Vault; GitHub holds no application secrets. Terraform reads these as data sources and injects them as Container Apps secrets.

`skylightdibbsglobalkv`: `ecr-refiner-demo-db-user`, `ecr-refiner-demo-db-password`, `ecr-refiner-demo-azuread-tenant-id`, `ecr-refiner-demo-client-id`, `ecr-refiner-demo-client-secret`

`skylightdibbsdemokv`: `ecr-refiner-auth-secret`

The AWS access key is created by Terraform and passed straight to the container app.

GitHub repository **variables** used by the workflows: `AZURE_CLIENT_ID`, `AZURE_PLAN_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AWS_REGION`. Repository **secrets**: `AWS_DEPLOY_ROLE_ARN`, `AWS_PLAN_ROLE_ARN`. Their values are the outputs of `terraform/bootstrap`. The workflows keep the AWS account ID and the app's access key ID out of their logs and plan comments.

## Bootstrapping from nothing

Use the Terraform version in `.terraform-version`.

```bash
az login
az account set --subscription "CDC - DIBBs"
# The az CLI may have a default resource group configured; clear it so
# commands below do not silently target the wrong group.
az configure --defaults group=
# Also sign in to the AWS account that holds the configuration bucket.

cd terraform/bootstrap
terraform init
terraform apply
terraform output

# Create the (empty) state for the demo root. Pull request plans run with an
# identity that can read state but not create it.
cd ../demo
terraform init
```

Then:

1. Create the GitHub environment `demo`, restrict its deployment branches to `main`, and set the repository variables and secrets listed above from the bootstrap outputs.
1. Run the `Deploy to demo` workflow with a version. The first run creates everything in `terraform/demo`.
1. Apply `demo/global` in `dibbs-tf-envs` so the hub gateway picks up the `refiner` container app FQDN.
1. Run `just cloud demo-prepare-db` to migrate and seed the database.

The role assignments on the shared state container carry a condition that limits each identity to blobs under `ecr-refiner/`. If `terraform init` in CI is denied access to the state, check that condition first (`state_blob_conditions` in `bootstrap/azure.tf`).

## Day-to-day

- Deploy a version: see [`releases/DEMO_RELEASE.md`](../releases/DEMO_RELEASE.md).
- Change infrastructure: open a pull request. The `Terraform plan` workflow comments the plan for both roots. Merging applies `terraform/demo` with the image that is already deployed. A change to `terraform/bootstrap` is **not** applied by CI; someone has to apply it by hand.
- Logs: `just cloud demo-logs`.
- Plan locally:

  ```bash
  cd terraform/demo
  terraform init
  terraform plan \
    -var "image=$(terraform output -raw image)" \
    -var "ops_image=$(terraform output -raw ops_image)"
  ```

## Notes

- **Business hours only.** tf-envs stops the shared PostgreSQL server and the hub gateway overnight and at weekends. The application stays up but its health check fails, and deploys fail their final check. The container's startup and liveness probes use `/` for this reason.
- **Fixed names in AWS.** The bucket, KMS key, IAM user and its policy were created from `dibbs-tf-envs` and imported here, so their names keep the old `demo-dibbs-er-` prefix.
- **Never `terraform destroy` the demo root.** The bucket and its key have `prevent_destroy` set, and the deploy role cannot delete them, but the rest of the stack would go.
- **Request timeout.** Container Apps ingress ends a request after 240 seconds, before the hub gateway's 300.
