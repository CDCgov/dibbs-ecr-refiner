-- migrate:up
-- per-section handling for uncoded entries (#1953): an entry whose code
-- elements carry no code a configuration could match (a nullFlavor, an NDC,
-- a local code -- see `app/services/ecr/DIBBs-eCR-Refiner-Uncoded-Data-Guide.md`)
-- can never match, so under "refine" it is removed. "keep" retains it. the
-- default preserves today's behaviour for every existing configuration.
--
-- which sections may be set to "keep" is enforced in the application layer
-- alongside the other section rules -- see
-- `app/services/ecr/policy.py::normalize_uncoded`
CREATE TYPE section_uncoded AS ENUM ('keep', 'remove');

ALTER TABLE configurations_sections
  ADD COLUMN uncoded section_uncoded NOT NULL DEFAULT 'remove';


-- migrate:down
ALTER TABLE configurations_sections DROP COLUMN uncoded;

DROP TYPE section_uncoded;
