# Changelog

A running changelog of the reasons active configs were updated.

To see the architectural decisions that went into the

## Version 3

Sections gained a required `uncoded` field (`"keep"` or `"remove"`) for per-section uncoded data handling ([#1953](https://github.com/CDCgov/dibbs-ecr-refiner/issues/1953)). This is a structural change: a version 2 file has no `uncoded`, so every active configuration must be regenerated.

## Version 2

The initial refinement algorithm incorrectly refined the RR by retaining all included condition SNOMED codes rather than codes just for the primary condition. This created issues where configurations with external condition code sets incorrectly resulted in RR's with multiple conditions included. This was fixed in [#1982](https://github.com/CDCgov/dibbs-ecr-refiner/commit/ca4792f3d26afb31b0ccc8a2cdd0f6e92c0578b4).

Although no structural changes to the activations file were needed, the contents of `included_condition_rsg_codes` were changed to just include the primary condition's codes. Thus, this warranted a reactivation / use of the schema version bump.

## Version 1

Initial commit.
