# Contributing to TekkenDocs

## Changing loader data

Loader data must stay backwards compatible with the code from the previous deploy. Tabs opened before a deploy keep running the old code but fetch data from the new server, so they crash if a field they read is gone or has changed shape.

- **Backwards compatible**, such as adding a field: one deploy.
- **Not backwards compatible**, such as removing, renaming or reshaping a field: two deploys.
  1. Stop reading the field in the components.
  2. Remove or change the field in the loader.

Example: #758 removed `tables` from the T8 character loader together with the `tables.map(...)` that read it, and old tabs crashed with `Cannot read properties of undefined (reading 'map')`.
