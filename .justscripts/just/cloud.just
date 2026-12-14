alias h := _default
alias help := _default

demo_resource_group := 'dibbs-refiner'
demo_app := 'refiner'
demo_ops_job := 'refiner-ops'

@_default:
    just --list cloud

[doc('Deploy an image tag (for example 1.2.6 or main) to the Demo environment')]
[group('azure')]
demo-deploy version:
    gh workflow run deploy-demo.yml --ref main -f version={{ version }}
    @echo "Watch it with: gh run watch \$(gh run list --workflow deploy-demo.yml --limit 1 --json databaseId --jq '.[0].databaseId')"

[doc('Run migrations, seeding and active configuration regeneration in the Demo environment')]
[group('azure')]
demo-prepare-db:
    az containerapp job start \
      --name {{ demo_ops_job }} \
      --resource-group {{ demo_resource_group }}

[doc('Show recent runs of the Demo ops job')]
[group('azure')]
demo-ops-runs:
    az containerapp job execution list \
      --name {{ demo_ops_job }} \
      --resource-group {{ demo_resource_group }} \
      --query "[].{name:name, status:properties.status, started:properties.startTime}" \
      -o table

[doc('Follow the application logs in the Demo environment')]
[group('azure')]
demo-logs:
    az containerapp logs show \
      --name {{ demo_app }} \
      --resource-group {{ demo_resource_group }} \
      --follow

[doc('Retrieve the DB_URL for the Demo environment')]
[group('azure')]
demo-db-url:
    az containerapp secret show \
      --name {{ demo_app }} \
      --resource-group {{ demo_resource_group }} \
      --secret-name db-url \
      --query value \
      -o tsv

[doc('Retrieve a list of jurisdictions who have authored conditions in the demo application')]
[group('azure')]
demo-jurisdiction-authored:
    psql $(just cloud demo-db-url) -c "SELECT c.jurisdiction_id, c.display_name FROM configurations AS c ORDER BY c.jurisdiction_id;"
