# Chapter 20, Primmel and Selagraph interoperability

> *In this chapter:* the Primmel and Selagraph boundary, capability
> negotiation and the evaluator seam, how Selagraph embeds Primmel
> profile models as canonical LML external model libraries, how a
> document containing both profiles is projected, how Primmel preserves
> the Selagraph profile losslessly, and a worked example end to end.

---

Chapter 19 made Primmel a canonical LML profile. This chapter is the
other half of the interchange program: canonical LML is the shared
interchange interface, and each language keeps its own authority.
Primmel owns executable standard semantics; Selagraph owns document and
model-graph authoring, prose, localization, templates and views,
evaluation and assertions, projections, and the agent and runtime
surfaces. Neither reimplements the other, and neither reduces the
other to the lowest common denominator.

The contract is symmetric:

- **Selagraph embeds Primmel models** as canonical LML external model
  libraries, exactly like any other LML model. It imports the profile
  model and binds the profile's type values; it never reimplements
  Primmel semantics.
- **Primmel preserves Selagraph profile data** (`selm`, URI
  `https://www.selagraph.org/ns/selm#`) losslessly. When an operation
  needs Selagraph semantics, Primmel delegates through an adapter or
  refuses explicitly.

## 20.1 What executes where

| Concern | Owner | How the other side uses it |
|---|---|---|
| subjects, requirements, limits, checks, conformance tests, verdicts, evidence, processes, forms, passports | Primmel | Selagraph imports the profile model, authors nodes of these classes, and delegates checks and evaluation |
| OCL evaluation, verdict re-execution, coverage and conformance calculus | Primmel | optional evaluator adapter invoked by Selagraph; no reimplementation |
| document and model-graph authoring, headings, prose | Selagraph | Primmel preserves `selm` nodes; projection reads Primmel data as model nodes |
| localization, templates and views | Selagraph | Primmel preserves localized `selm` data; Primmel has its own `primmel::Text` spelling profile |
| projections and flattening to HTML, PDF, JSON-LD and other targets | Selagraph | projection carries Primmel nodes as model content; it never runs Primmel semantics |
| assertions and document-level checks | Selagraph | assertions over Primmel nodes are structural unless delegated to the Primmel evaluator |
| profile manifest, capability declaration, evaluator identity | both, by namespace | each namespace names its own evaluator URN |
| foreign-profile preservation | both | parse, preserve and re-emit the other's profile data byte-semantically |

The two evaluator identities are distinct and never conflated:

| Profile | Namespace URI | Evaluator URN |
|---|---|---|
| `primmel` 1.0 | `urn:primmel:vocab:` | `urn:primmel:evaluator:ocl` |
| `selm` 1.0 (Selagraph) | `https://www.selagraph.org/ns/selm#` | `urn:selagraph:evaluator:document` |

A processor that sees a construct from a profile it does not own
preserves the data and either delegates the semantic request to the
declared evaluator or refuses it with a structured diagnostic. It never
pretends to execute foreign semantics.

## 20.2 Capability negotiation and the evaluator boundary

Capability negotiation is data. Each profile ships a manifest: a
`primmel::Profile` instance for Primmel (chapter 19, section 19.3),
and the Selagraph profile manifest in the `selm` namespace. A consumer
reads the manifest, the required profile versions, and the capability
declarations of the available evaluators before it executes anything.

The negotiation sequence:

1. **Read requires.** The document declares `require "primmel/1.0"`
   and `require "selm/1.0"` and binds each prefix to its namespace URI.
2. **Check manifests.** For each required profile the processor looks
   up the manifest for that namespace and version and compares name,
   version, namespace URI and evaluator URN.
3. **Match capabilities.** For every profile construct the document
   uses, the provider's capability list must contain the construct. An
   unknown construct is preserved as data and reported with
   `E-PROFILE-CONSTRUCT-UNKNOWN`; it is never executed or dropped.
4. **Bind evaluators.** When a semantic operation targets a Primmel
   construct, the request is sent to `urn:primmel:evaluator:ocl`
   through the optional adapter. When the adapter is absent, the
   operation fails with `E-PROFILE-FOREIGN-SEMANTICS` and the data is
   left intact.
5. **Report structured results.** A delegated result carries the
   evaluator URN, the profile version, the constructs evaluated and the
   verdict or diagnostic; the calling side never synthesizes a verdict
   it did not receive.

```lml
instance "primmel-evaluator-ocl" primmel::Capability {
  name = "primmel-evaluator"
  version = "1.0"
  evaluator = "urn:primmel:evaluator:ocl"
  semantics_provider = "urn:primmel:evaluator:ocl"
  constructs = ["subject", "requirement", "limit", "formula", "constraint", "verdict"]
}
```

The boundary in one sentence: **Selagraph projects documents and
delegates Primmel semantics; Primmel preserves Selagraph documents and
never claims projection features.** The adapter is a pure boundary
object: it receives serialized Primmel profile data, returns serialized
verdicts and diagnostics, and neither side reaches into the other's
internals.

## 20.3 Embedding Primmel models in Selagraph

Selagraph imports the Primmel profile model package as a canonical LML
external model library, with the ordinary `use` form:

```sel
use primmel from "primmel/1.0/profile.lml"
```

Once imported, the profile's classes become Selagraph types:
`primmel.requirement`, `primmel.limit`, `primmel.formula`,
`primmel.constraint`, `primmel.quantity-value`, and so on (the class
name's case boundary becomes a hyphen, exactly as for every imported
LML model). A Selagraph document authors Primmel constructs as typed
nodes, and the evaluator may read them as the same profile instances
Primmel reads.

Worked example. The Primmel package is a canonical LML package (see
`examples/canonical-lml/` and `examples/selagraph-interop/`):

```lml
lml "1.0"
require "primmel/1.0"

namespace primmel {
  uri "urn:primmel:vocab:"
  prefix "primmel"
}

instances Requirements {
  instance "measuring_range_max" primmel::Requirement {
    id = "/req/metrological/measuring-range-max"
    name = "Maximum load of the measuring range"
    modality = "shall"
    binds_to = ["sample.test_context.d_max", "model.parameters.e_max"]
    statement = "The value of the largest load applied to a load cell during test shall not be greater than E_max."
  }
}
```

The Selagraph document imports the profile and fills two Primmel
constructs as document nodes:

```sel
use primmel from "../canonical-lml/primmel-profile.lml"

~~ Verification

{
  type: primmel.requirement
  id: /req/metrological/measuring-range-max
  name: Maximum load of the measuring range
  modality: shall
  binds_to: [sample.test_context.d_max, model.parameters.e_max]
  statement: The value of the largest load applied to a load cell during test shall not be greater than E_max.
}

{
  type: primmel.limit
  id: measuring_range_max
  uses: [sample.test_context.d_max, model.parameters.e_max]
}
```

What Selagraph does with them:

- **Parses** them as nodes of the imported model, with the same field
  names and types the profile model declares.
- **Materializes** them through the model's own mappings; it does not
  translate them into a Selagraph-specific requirement class.
- **Checks structurally** (references resolve, required attributes are
  present, profiles are declared). Semantic checks such as OCL
  satisfaction or verdict re-execution are delegated to the Primmel
  evaluator when an adapter is bound.
- **Never rewrites** a Primmel node into a Selagraph node. Round-trip
  emission keeps the `primmel::` profile data intact.

## 20.4 Projecting a document that carries Primmel nodes

Projection is a pure function of the graph, the target and the
options. A Selagraph projection carries Primmel nodes as model content:
the requirement's `statement` projects as text, its `binds_to` and
`limit` project as structured fields, and its type renders through the
projection the model declares. Projection does not evaluate Primmel
semantics, so a project run without an evaluator never invents a
pass/fail verdict.

```sel
project(document, target: "html")
```

The command-line equivalent projects the same document:

```bash
selagraph project --target html document.sel -o document.html
```

The resulting HTML contains the projected requirement text and its
structured identifiers. If the projection is asked to include a
computed verdict, Selagraph sends the Primmel request through the
evaluator adapter; with no adapter bound the projection refuses that
field with `E-PROFILE-EVALUATOR-UNAVAILABLE` rather than rendering a
guess.

The projection contract is unchanged from the Projections extension: a
projection is deterministic and pure, escapes its own output, and
depends only on the instance, the target and the options. The profile
boundary adds one rule: **a projection over a foreign-profile node is
either a declared projection of that profile or a refusal; it is never
a silent flattening of the node's type into prose.**

## 20.5 Preserving the Selagraph profile in Primmel

The reciprocal direction is preservation. A Selagraph document is a
canonical LML document in the `selm` namespace (URI
`https://www.selagraph.org/ns/selm#`). When Primmel loads such a
document, or a mixed document carrying both profiles, every `selm`
declaration and instance is parsed and preserved. Primmel's formatter
and canonical dump re-emit the foreign data unchanged, including
comments, order and source spans.

```lml
lml "1.0"
require "primmel/1.0"
require "selm/1.0"

namespace primmel {
  uri "urn:primmel:vocab:"
  prefix "primmel"
}

namespace selm {
  uri "https://www.selagraph.org/ns/selm#"
  prefix "selm"
}

instances Requirements {
  instance "measuring_range_max" primmel::Requirement {
    id = "/req/metrological/measuring-range-max"
    modality = "shall"
  }
}

// Selagraph-owned document nodes: preserved losslessly by Primmel.
instances SelagraphDocuments {
  instance "doc" selm::Document {
    id = "doc"
    title = "Cross-profile document"
    sections = [ref:(SelagraphSections.scope)]
  }
}

instances SelagraphSections {
  instance "scope" selm::Section {
    id = "scope"
    title = "Scope"
    content = "The document section authored in the Selagraph profile."
  }
}
```

The preservation contract, mechanically checked:

- `primmel load` then `primmel dump` is a semantic fixed point for the
  whole document, foreign data included;
- `primmel fmt` re-emits every foreign instance with its original
  values, references, comments and declaration order;
- a cross-profile round-trip preserves both profiles' manifests and
  namespace bindings;
- when execution of `selm` semantics is requested, Primmel sends the
  request to the declared evaluator (`urn:selagraph:evaluator:document`)
  through an adapter, or refuses with a diagnostic:

```text
E-PROFILE-FOREIGN-SEMANTICS: profile "selm/1.0" is not owned by
evaluator "urn:primmel:evaluator:ocl"; data preserved, execution refused
(no adapter for https://www.selagraph.org/ns/selm#).
```

A mixed-profile document is therefore safe to route through either
processor: Primmel formats and packages it without touching the
Selagraph data, Selagraph projects it without claiming Primmel
semantics, and whichever side needs the other's semantics asks the
declared evaluator.

## 20.6 The worked example end to end

The repository examples hold the complete chain:

```text
examples/
  canonical-lml/
    profile.lml               # primmel::Profile manifest (1.0)
    primmel-profile.lml       # the primmel profile model package
    package.primmel           # primmel::Package manifest
    model/load-cell.lml       # subject, requirement, limit, formula, quantity
    fragments/r60-1.lml       # primmel::Document and fragment sentences
    maps/r60-map.lml          # primmel::Map and pair justification
    foreign-profile.lml       # mixed primmel + selm document
  selagraph-interop/
    package.primmel           # the Primmel package manifest
    model/load-cell.lml       # the Primmel data Selagraph reads
    document.sel              # Selagraph document importing the profile
  migration/
    legacy-model.prl          # legacy surface (migration input)
    legacy-model.lml          # its canonical LML target
```

The steps, each with its proof command:

1. **Validate the Primmel profile manifest and package.** Primmel reads
   `profile.lml` and `package.primmel`; every profile instance resolves
   to its class and every `ref:(...)` resolves to an instance. Gate:
   `primmel check` over `examples/canonical-lml` reports zero errors.
2. **Import and fill in Selagraph.** `document.sel` imports
   `primmel-profile.lml`, authors `primmel.requirement`,
   `primmel.limit` and `primmel.quantity-value` nodes, and projects the
   document to HTML. Gate: `selagraph project --target html document.sel`
   exits zero and the output contains the requirement statement.
3. **Delegate a semantic check.** With the Primmel evaluator adapter
   bound, an assertion over a Primmel requirement is sent to
   `urn:primmel:evaluator:ocl`; the structured verdict returns with the
   evaluator URN. Without the adapter the same assertion refuses with
   `E-PROFILE-EVALUATOR-UNAVAILABLE`, and the document still parses and
   projects. Gate: the adapter and no-adapter cases are both fixtures.
4. **Preserve the Selagraph profile in Primmel.** Primmel loads
   `foreign-profile.lml`, dumps it canonically, and the second dump is
   byte-identical; the `selm` namespace and instances are untouched.
   A semantic request over a `selm` node refuses with
   `E-PROFILE-FOREIGN-SEMANTICS` unless the Selagraph adapter is bound.
   Gate: `primmel fmt --check` on the mixed document plus the
   round-trip fixture.

The capability boundary is visible in the example itself: the profile
manifest names `urn:primmel:evaluator:ocl`, the Selagraph profile
manifest names `urn:selagraph:evaluator:document`, and each side's
capability record enumerates only the constructs it can execute or
project. Nothing in the exchanged LML data depends on either
implementation's internals.

## 20.7 Conformance and validation rules

- a Selagraph import of `primmel` names the profile model package and
  version; a missing profile package fails with `E-PROFILE-MISSING`;
- a Selagraph document's Primmel typed nodes validate against the
  imported profile model; unknown classes or attributes are errors, not
  silently ignored;
- projection over a Primmel node is deterministic and carries the
  node's declared profile identity; a verdict field without a bound
  evaluator refuses explicitly;
- Primmel preserves foreign `selm` declarations, instances, references
  and comments through load, format and dump; the canonical dump is a
  fixed point;
- execution of foreign semantics is delegated to the declared evaluator
  or refused with a structured diagnostic naming the profile, version,
  namespace URI and evaluator URN;
- the two evaluator URNs are never merged: a Primmel verdict is
  produced only by the Primmel evaluator, a Selagraph projection only
  by Selagraph;
- both sides pass the four canonical LML conformance classes of
  chapter 19, section 19.8, including the foreign-profile round-trip
  class.

## 20.8 Summary

- Canonical LML is the shared interchange interface; Primmel owns
  executable standard semantics, Selagraph owns document and projection
  features, and neither reimplements the other.
- Selagraph embeds Primmel models as canonical LML external model
  libraries (`use primmel from "..."`), authors `primmel.*` typed nodes,
  and delegates checks and evaluation through the optional evaluator
  adapter, or refuses explicitly.
- Primmel preserves the Selagraph profile (`selm`, URI
  `https://www.selagraph.org/ns/selm#`) losslessly through load,
  format and dump, and delegates or refuses its semantics.
- Capability negotiation is data: profile manifests, capability
  records, evaluator URNs and structured diagnostics
  (`E-PROFILE-MISSING`, `E-PROFILE-VERSION`,
  `E-PROFILE-CONSTRUCT-UNKNOWN`, `E-PROFILE-FOREIGN-SEMANTICS`,
  `E-PROFILE-EVALUATOR-UNAVAILABLE`).
- The worked example in `examples/` proves the chain: import, fill-in,
  projection, delegated evaluation, and mixed-profile preservation.

*Next: [Volume overview](README.md): the chapter map of Volume I.*
