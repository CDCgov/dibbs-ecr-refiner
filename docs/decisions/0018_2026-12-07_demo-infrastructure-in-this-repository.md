# 18. Demo infrastructure and deploys live in this repository

Date: 2026-12-07

## Status

Proposed

<!-- draft: add an entry to `docs/decisions/decisions.json` when filed -->

## Context and Problem Statement

The Refiner's demo environment (https://refiner.dibbs.tools) was defined in a separate, private repository, `skylight-hq/dibbs-tf-envs`, next to the infrastructure for the other DIBBs products. Deploying it took four steps across two repositories:

1. Run a workflow here that only sent a `repository_dispatch` to the infrastructure repository and reported success immediately.
2. Watch the workflow there run `terraform apply`, and copy the new container's IP address out of its log.
3. Point the shared Application Gateway at that IP by hand. The demo ran on Azure Container Instances, which get a new private IP on every deploy, so the site returned 502 until this was done.
4. Run migrations from a laptop with the `ops` image, with database and AWS credentials copied out of Key Vault.

People who could merge code here could not necessarily see, let alone change, how it was deployed. Query Connector had the same arrangement and moved its infrastructure into its own repository in October 2026.

The question this ADR answers: **where should the Refiner's demo infrastructure be defined, and what should a deploy look like?**

## Decision Drivers

- A deploy should be one action in one repository, with its result visible there.
- A deploy should not take the site down or need a manual fix afterwards.
- Infrastructure that only the Refiner uses should change through pull requests in this repository.
- Infrastructure shared between DIBBs products should keep a single owner.

## Considered Options

1. **Leave it where it is.** No work, and none of the problems above go away.
2. **Move the existing Terraform here unchanged.** Ownership moves, but the gateway still tracks a container IP that changes on every deploy, so the manual fix and the outage stay.
3. **Rebuild the demo on Azure Container Apps in this repository**, the way Query Connector did.

## Decision Outcome

Option 3.

- `terraform/demo` defines everything that only the Refiner uses: its network, the Container Apps environment, the `refiner` container app, an `ops` job, and the S3 bucket and IAM user the demo stores configurations with. The `Deploy to demo` workflow applies it.
- `terraform/bootstrap` defines the identities GitHub Actions assumes, and is applied by hand.
- `dibbs-tf-envs` keeps what is shared: the Application Gateway and DNS for `dibbs.tools`, the PostgreSQL server and the `refiner` database on it, the Key Vaults and the Entra ID application. It refers to the Refiner in exactly one place, a lookup of the container app's name.
- Deploys are started by hand with a version, as before, because the demo follows releases. Changes to `terraform/demo` are applied when they merge to `main`, with whatever version is already deployed.
- The container app has a stable private hostname, so the gateway no longer needs updating after a deploy, and a new revision only takes traffic once it is healthy.
- The `ops` image runs as a job inside the environment and is started by hand. It replaces the laptop step.

This applies to the demo only. APHL deploys the same images to AIMS with its own tooling, and nothing here changes that.

### Consequences

- Good: one workflow in this repository deploys the demo and reports the real result.
- Good: deploys no longer cause an outage or need a manual step.
- Good: pull requests that change infrastructure show a Terraform plan before merge.
- Good: nobody needs database or AWS credentials on a laptop to run migrations.
- Neutral: Container Apps routes requests on its own hostname, so the server can no longer learn its public address from the `Host` header. The `APP_BASE_URL` setting supplies it for the OIDC redirect.
- Bad: this repository now holds Terraform and three more workflows to maintain, and its CI can change cloud resources. That access is limited to the `demo` GitHub environment on `main`; pull requests get read-only identities.
- Bad: the demo still depends on shared infrastructure defined elsewhere. Changing the public hostname, the database or the Key Vault secrets takes a change in `dibbs-tf-envs`.

## Open Questions

- Should a deploy start the `ops` job itself? ADR 12 leaves the ordering of the application, Lambda and `ops` containers open; until that is settled the job is started by hand.
