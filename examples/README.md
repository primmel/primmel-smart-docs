# Canonical LML examples

These files are the runnable, CI-checked examples of the canonical LML
profile interchange described in Volume I chapters 19 and 20.

- `canonical-lml/profile.lml`: the `primmel::Profile` manifest (name,
  version, namespace, URI, evaluator, constructs).
- `canonical-lml/primmel-profile.lml`: the `primmel` profile model
  package: standard LML classes, enums and attributes.
- `canonical-lml/package.primmel`: a canonical LML package manifest
  (`primmel::Package`).
- `canonical-lml/model/load-cell.lml`: subject, attributes, structured
  expressions, requirements, limits and quantities.
- `canonical-lml/fragments/r60-1.lml`: a canonical LML fragment
  document (`primmel::Document`, `primmel::Fragment`).
- `canonical-lml/maps/r60-map.lml`: a canonical LML map document
  (`primmel::Map`, `primmel::MapPair`).
- `canonical-lml/foreign-profile.lml`: a mixed `primmel` + `selm`
  document proving foreign-profile preservation.
- `selagraph-interop/`: the Primmel package plus the Selagraph
  document that imports the profile model package, fills Primmel
  constructs and projects the document.
- `migration/legacy-model.prl` and `migration/legacy-model.lml`: the
  legacy `.prl` migration input and its canonical LML target.

Run the checker from the repository root:

```bash
npm run check:examples
```

The checker validates the canonical example documents structurally
(prologue, profile require, namespace binding, balanced delimiters,
no legacy top-level keywords), checks the Selagraph interop example,
and checks the documentation code fences: no legacy `prl` fence
remains, and every canonical LML fence is well formed.
