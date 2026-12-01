# Operations

## Environment variables

| Name                    | Description                                                | Required        | Default value |
| ----------------------- | ---------------------------------------------------------- | --------------- | ------------- |
| `ENV`                   | Runtime environment, such as `development` or `production` | Yes             | N/A           |
| `DB_URL`                | The PostgreSQL database URL                                | Yes             | N/A           |
| `DB_PASSWORD`           | The PostgreSQL password                                    | Yes             | N/A           |
| `S3_BUCKET_CONFIG`      | S3 bucket containing configuration artifacts               | Yes             | N/A           |
| `AWS_REGION`            | AWS region used when creating the S3 client                | Yes             | N/A           |
| `SSL_MODE`              | PostgreSQL `sslmode` value                                 | No              | `require`     |
| `AWS_ACCESS_KEY_ID`     | AWS access key for local/demo S3 access                    | Local/demo only | N/A           |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for local/demo S3 access                    | Local/demo only | N/A           |
| `S3_ENDPOINT_URL`       | Custom S3 endpoint, used for LocalStack/demo S3            | Local/demo only | N/A           |

## entrypoint.sh

The `entrypoint.sh` file in this directory is used as the entrypoint for the `Dockerfile.ops` container image. This exists to create an `ops` container that is capable of running Refiner operational tasks in CI, such as:

- Running migration software and applying changes to database schema
- Running TES data seeding/updating scripts

This script does the following:

- Guarantees `DB_URL` and `DB_PASSWORD` variables are present in the environment
- Automatically assembles a `DATABASE_URL` compatible with `migrate`
- Provides simple commands to run for common tasks
  - `migrate`
  - `import`
  - `python`
  - `prepare-db`
  - `regenerate-active-configs`
- Allows for custom commands

## Using the `ops` container

The `ops` container image builds can be found in [Refiner's GHCR](https://github.com/CDCgov/dibbs-ecr-refiner/pkgs/container/dibbs-ecr-refiner%2Fops). Below commands are documented using dummy and/or local values, but should be swapped with the actual live ENV values in live envs. The `-e SSL_MODE='disable' \` is set for local runs where SSL isn't configured, but will probably need to be removed for live runs.

The most common production task will be to run migrations and seed the database. We can do that with this single command:

```sh
docker run --rm \
  --network dibbs-ecr-refiner_default \
  -e SSL_MODE='disable' \
  -e ENV='local' \
  -e DB_URL='postgresql://postgres:refiner@db:5432/refiner' \
  -e DB_PASSWORD='refiner' \
  -e AWS_REGION='noop' \
  -e S3_BUCKET_CONFIG='local-config-bucket' \
  -e AWS_ACCESS_KEY_ID='noop' \
  -e AWS_SECRET_ACCESS_KEY='noop' \
  -e S3_ENDPOINT_URL='http://localstack:4566' \
  ops prepare-db
```

We can run migration commands independently as well:

```sh
docker run --rm \
  --network dibbs-ecr-refiner_default \
  -e SSL_MODE='disable' \
  -e ENV='local' \
  -e DB_URL='postgresql://postgres:refiner@db:5432/refiner' \
  -e DB_PASSWORD='refiner' \
  -e AWS_REGION='noop' \
  -e S3_BUCKET_CONFIG='local-config-bucket' \
  -e AWS_ACCESS_KEY_ID='noop' \
  -e AWS_SECRET_ACCESS_KEY='noop' \
  -e S3_ENDPOINT_URL='http://localstack:4566' \
  ops migrate up
```

We are also able to seed the database with TES data independently:

```sh
docker run --rm \
  --network dibbs-ecr-refiner_default \
  -e SSL_MODE='disable' \
  -e ENV='local' \
  -e DB_URL='postgresql://postgres:refiner@db:5432/refiner' \
  -e DB_PASSWORD='refiner' \
  -e AWS_REGION='noop' \
  -e S3_BUCKET_CONFIG='local-config-bucket' \
  -e AWS_ACCESS_KEY_ID='noop' \
  -e AWS_SECRET_ACCESS_KEY='noop' \
  -e S3_ENDPOINT_URL='http://localstack:4566' \
  ops import
```

## Running the `ops` container against the Azure demo environment

To run the ops image against the Skylight DIBBs demo environment, make sure you have the correct ops image installed locally from which to run the commands. For example, if you're deploying tagged image 0.0.12, make sure the ops image tag matches the tag for the image you're seeking to deploy.

You'll need the following credentials. Get this from a developer on the team or from the relevant key vault config in Azure.

```sh
docker run \
  -e ENV='demo' \
  -e DB_URL='<SECRET_VALUE>' \
  -e DB_PASSWORD='<SECRET_VALUE>' \
  -e AWS_REGION='<SECRET_VALUE>' \
  -e S3_BUCKET_CONFIG='<SECRET_VALUE>' \
  -e AWS_ACCESS_KEY_ID='<SECRET_VALUE>' \
  -e AWS_SECRET_ACCESS_KEY='<SECRET_VALUE>' \
  -e S3_ENDPOINT_URL='<SECRET_VALUE>' \
  ops prepare-db
```

You'll also need to check that your local IP address is allowlist in [the global DB firewall settings.](https://portal.azure.com/?l=en.en-us#@skylighthq.onmicrosoft.com/resource/subscriptions/6848426c-8ca8-4832-b493-fed851be1f95/resourceGroups/skylight-dibbs-global/providers/Microsoft.DBforPostgreSQL/flexibleServers/dibbs-global-postgres/networking). To do so

1. Navigate to the DIBBs global postgres database (or the equivalent DB that is supporting the demo environment)
1. Navigate to Settings > Networking
1. Confirm that your IP address is listed in the allowlist. If not, add it and hit save! Note the handy "add current client IP address" option.
1. From there, you should be able to access the DB connection locally to run the relevant ops container commands.

## Bumping the active.json schema version

The ops container also contains the ability to bump the generated `active.json` schema version in stances where the generated artifact needs to be updated. Architectural decisions on why we did so available in [the relevant ADR](docs/decisions/0012_2026-06-24_updating-active-configs-in-s3.md)

To do so:

- Locate the `CURRENT_ACTIVE_CONFIG_SCHEMA_VERSION` value in `payloads.py` and bump the active version up to the appropriate version.
- The test in `test_activations.py` should fail with the schema bump. Update the fixture value under `fixtures/activations` with the appropriate schema shape and version and update the test so that it’s passing
- Add a note to the activations [changelog.md](refiner/tests/fixtures/activations/changelog.md) detailing what / why the change occurred
- Run the ops container against the relevant environment. This should be packaged in the `prepare-db` command for APHL environments, but for demo, you might need to run something like:

```sh
 docker run --rm \
  -e ENV='demo' \
  -e DB_URL='<SECRET_VALUE>' \
  -e DB_PASSWORD='<SECRET_VALUE>' \
  -e AWS_REGION='us-east-1' \
  -e S3_BUCKET_CONFIG='<SECRET_VALUE>' \
  -e AWS_ACCESS_KEY_ID='<SECRET_VALUE>' \
  -e AWS_SECRET_ACCESS_KEY='<SECRET_VALUE>' \
  -e S3_ENDPOINT_URL='https://s3.amazonaws.com' \
  ops regenerate-active-configs
```
