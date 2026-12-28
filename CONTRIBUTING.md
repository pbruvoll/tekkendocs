# Contributing to TekkenDocs

## Changing loader data

Loader data must stay backwards compatible with the code from the previous deploy. Tabs opened before a deploy keep running the old code but fetch data from the new server, so they crash if a field they read is gone or has changed shape.

- **Backwards compatible**, such as adding a field: one deploy.
- **Not backwards compatible**, such as removing, renaming or reshaping a field: two deploys.
  1. Stop reading the field in the components.
  2. Remove or change the field in the loader.

Example: #758 removed `tables` from the T8 character loader together with the `tables.map(...)` that read it, and old tabs crashed with `Cannot read properties of undefined (reading 'map')`.

## Follow the existing pattern

Add new code the same way as the similar code next to it. If it seems to need special handling, first check that the reason is real, for example by searching for the code that would break. If it is, explain the reason in a comment.

Example: a new csv column from wavu goes in the `columns` list in `utils/wavuJsonToCsv.py`, like the other wavu fields. The work on #605 first gave it its own variable to keep it last, in case a script read the csv by position. No script did.

## Write comments for the reader

Prefer names and structure that make a comment unnecessary. If one is still needed, it should answer a question that someone reading only the finished code would have. The reasons for choosing one solution over another go in the pull request description.

Example: `// some CDNs replace the page of a 502 with their own` stood next to code that returned a 404 or a 503. It explained why 502 was not chosen, but nothing in the code mentioned 502, so it only raised questions.
