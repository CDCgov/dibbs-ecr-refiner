# Deploying to Demo

The demo environment (https://refiner.dibbs.tools) is deployed from this repository by the [Deploy to demo](https://github.com/CDCgov/dibbs-ecr-refiner/actions/workflows/deploy-demo.yml) GitHub action. The infrastructure is defined in [`terraform/`](../terraform/README.md).

A deploy starts a new revision next to the running one and only moves traffic once the new revision is healthy, so the site stays up throughout.

## Prerequisite permissions

- Ability to run actions in the Refiner repo.
- For the migration step only: access to the Skylight Azure subscription, with the Azure CLI signed in (`az login`).

## Instructions

Deploy during US business hours. The shared database and the gateway in front of the demo site are stopped overnight and at weekends, and the deploy fails its health check while they are down.

1. Run the action from `main` with the release version to deploy, such as `1.4.0`. From a terminal: `just cloud demo-deploy 1.4.0`. Only versions cut with the [release candidate builder job](./RELEASE.md) are accepted; `main` and branch images are not.
1. Watch the run. It finishes once the new revision is serving and `https://refiner.dibbs.tools/api/healthcheck` returns 200. If it fails, the previous revision keeps serving.
1. If the release changes the database schema or the condition data, run `just cloud demo-prepare-db`. This starts the `ops` image that matches the deployed version (migrations, seeding, and regeneration of the active configuration files) as a job inside the environment. Check on it with `just cloud demo-ops-runs`.

> [!WARNING]
> **Double check that the database schema and what the application expects match each other. If in doubt, run the migrations.**

To double check the deploy, the application commit hash is displayed at the bottom of the footer, which you can compare against the commit the version was built from.

## Rolling back

Run the action again with the previous version, which must be newer than `1.2.6`: that release and earlier ones do not support `APP_BASE_URL`, so signing in does not work on this infrastructure. If the release you are rolling back from ran a migration that the previous version does not understand, fix forward instead.

## Infrastructure changes

Changes under `terraform/demo` are applied automatically when they merge to `main`, keeping whatever version is currently deployed. The plan is posted on the pull request before that. See [`terraform/README.md`](../terraform/README.md).
