# Chapter 19, Canonical LML and the Primmel profile

> *In this chapter:* Primmel as a canonical LML profile: the canonical
> LML syntax, the `primmel` namespace and profile model, the profile
> manifest and capabilities, expressions and quantities as structured
> profile data, canonical package/fragment/map layouts, lossless
> foreign-profile preservation, migration from `.prl`, and the
> conformance classes every processor is measured against.

---

Chapters 1 to 18 specified Primmel's constructs in the bespoke `.prl`
surface. This chapter makes the interchange contract explicit: LML
core grammar is unchanged, Primmel-greater constructs are a versioned
canonical LML profile model in the `primmel` namespace (URI
`urn:primmel:vocab:`), and every Primmel package is expressible as a
canonical LML document. Other LML languages, Selagraph first among
them, consume and embed Primmel models as canonical LML external model
libraries instead of reimplementing a Primmel parser (chapter 20).

The symbolic name of the profile is `primmel`, its version is `1.0`,
and its evaluator is `urn:primmel:evaluator:ocl`. Primmel remains the
authority for its executable semantics; LML carries the data.

## 19.1 Canonical LML at a glance

Canonical LML (RS 3001 for the core language, RS 3010 for mappings)
defines a fixed declaration grammar: models, packages, classes, enums,
data types, attributes, instances, references, namespaces, mappings,
views, string formats, includes and requires. Primmel adds no top-level
keyword to that grammar. Every Primmel-greater construct is an
instance of a class declared in the `primmel` profile model.

The core forms a canonical Primmel document uses:

| LML construct | Canonical form |
|---|---|
| prologue | `lml "1.0"` |
| required profile | `require "primmel/1.0"` |
| namespace | `namespace primmel { uri "urn:primmel:vocab:" prefix "primmel" }` |
| model block | `models primmel { class Profile { ... } }` |
| package block | `package Ceramics { class CeramicTile { ... } }` |
| class | `class Requirement { attribute name, String }` |
| attribute | `attribute name, String` or a block with `type` and `cardinality` |
| enum | `enum Modality { value shall value should value may }` |
| data type | `data_type QuantityText { definition "Lexical quantity" }` |
| declaration | `models primmel { ... }`, `class Name { ... }`, `enum Name { ... }` |
| named instance | `instance "id" primmel::Requirement { ... }` |
| instance collection | `instances Requirements { instance "id" primmel::Requirement { ... } }` |
| reference | `ref:(Requirements.measuring_range_max)` |
| include | `include "fragments/r60-1.lml"` |
| comment | `// line comment` |

The smallest complete Primmel document is a prologue, the profile
require, the namespace binding, and one profile instance:

```lml
lml "1.0"
require "primmel/1.0"

namespace primmel {
  uri "urn:primmel:vocab:"
  prefix "primmel"
}

instance "measuring_range_max" primmel::Requirement {
  id = "/req/metrological/measuring-range-max"
  name = "Maximum load of the measuring range"
  statement = "The value of the largest load applied to a load cell during test shall not be greater than E_max."
  modality = "shall"
  binds_to = ["sample.test_context.d_max", "model.parameters.e_max"]
  source = ["urn:oiml:pub:r:60-1:2021#clause-5.2"]
}
```

Three canonical-form rules follow from the LML contract:

- **Deterministic fixed point.** Canonical LML form is deterministic:
  parsing and re-emitting a document reaches a fixed point. The
  canonical serializer preserves declaration order and comments, and
  normalizes the layout; it never reorders authored semantics.
- **Word-safe identifiers.** Instance names in references are LML
  words (letters, digits, underscores) or quoted strings.
  `ref:(Requirements.measuring_range_max)` matches the instance named
  `measuring_range_max` in the `Requirements` collection. Path-valued
  ids such as `/req/metrological/measuring-range-max` live in the
  instance's `id` attribute.
- **Enum values are quoted data.** An enum-valued attribute is written
  with its string value (`modality = "shall"`), like every other LML
  scalar attribute; the profile model declares the enum.

The full core declaration grammar and its fixtures are the RS 3001
conformance set maintained by LutaML; Primmel inherits it unchanged.

## 19.2 The `primmel` profile model

The profile model package is itself a canonical LML document
(`primmel/profile.lml` in the profile distribution, mirrored by the
examples under `examples/canonical-lml/primmel-profile.lml`). It
declares every profile class, enum and data type as standard LML
constructs in `models primmel { ... }`. A consumer, Selagraph included,
imports this one model and understands every Primmel construct without
a Primmel-specific parser.

| Construct family | Profile class | Carries |
|---|---|---|
| profile manifest | `primmel::Profile` | name, version, namespace, uri, evaluator, constructs |
| capabilities | `primmel::Capability` | name, version, constructs, evaluator, semantics_provider |
| package manifest | `primmel::Package` | id, kind, title, version, editions, base_urn, uses, requires, provides, supersedes, validity, status, source, profile |
| subject | `primmel::Subject` | IS/HAS/DOES anatomy, source |
| attribute / datum | `primmel::AttributeDefinition` | id, name, data_type, unit, kind, irdi, origin, definition |
| requirement | `primmel::Requirement` | id, name, statement, modality, binds_to, limit, refs, source |
| limit | `primmel::Limit` | expression, uses |
| formula (derive) | `primmel::Formula` | context, stereotype, signature, inputs, body, output, display, source |
| constraint (inv) | `primmel::Constraint` | context, stereotype, inputs, body, violation |
| expression AST | `primmel::ExpressionNode` | kind, operator, name, value, left, right, args, source_text |
| input / output | `primmel::InputBinding`, `primmel::Output` | name, binding, from; symbol, unit, quantity_kind |
| quantity | `primmel::QuantityValue` | value, unit, uncertainty, tolerance, kind |
| process model | `primmel::Process` | id, name, signature, state, executor |
| evidence view | `primmel::Form` | id, name, fields |
| judgment | `primmel::Verdict`, `primmel::EvidenceRecord` | requirement, outcome, expression; registry, subject, value |
| terminology | `primmel::Term`, `primmel::Text`, `primmel::Spelling` | terms, localized prose sets, spelling codes |
| references | `primmel::Ref` | predicate, target, note |
| provenance | `primmel::Document`, `primmel::Fragment`, `primmel::Sentence` | urn, extract_of, fragments; kind, normative, title, sentence sets |
| mappings | `primmel::Map`, `primmel::MapPair` | id, kind, pairs; from, to, description, justification, coverage |
| twins | `primmel::Passport`, `primmel::Endpoint`, `primmel::ServeBinding`, `primmel::Monitor` | identifier, access classes; operation profiles; aspect, fresh_within; triggers, evaluate, emit |
| validation | `primmel::Check`, `primmel::AllowlistEntry` | schema, link, invariants, coverage, text_coverage; rule, match, reason, audit_ref |
| projections | `primmel::Projection` | of, carry, drop, note |
| discrepancy | `primmel::DiscrepancyRecord` | status, summary, sources, resolution, rationale |

The profile model declares the enums `PackageKind`, `PackageStatus`,
`Modality`, `Stereotype` and `ExpressionNodeKind`, and the data types
its classes use. Two rules keep the model honest:

- **No drift.** The profile model is generated or checked against the
  kernel's class registry; a class or facet that drifts fails CI.
- **No semantics in LML.** Classes carry structure and references.
  Evaluation, OCL checking, verdict re-execution and the twin runtime
  stay in the Primmel evaluator named by the profile manifest.

## 19.3 Profile manifest and capabilities

A profile manifest is a canonical LML instance of `primmel::Profile`.
Its six attributes are the contract: `name`, `version`, `namespace`,
`uri`, `evaluator` and `constructs`. The Primmel 1.0 manifest:

```lml
lml "1.0"
require "primmel/1.0"

namespace primmel {
  uri "urn:primmel:vocab:"
  prefix "primmel"
}

instance "primmel" primmel::Profile {
  name = "primmel"
  version = "1.0"
  namespace = "primmel"
  uri = "urn:primmel:vocab:"
  evaluator = "urn:primmel:evaluator:ocl"
  constructs = [
    "profile", "capability", "package", "document", "fragment",
    "subject", "attribute_definition", "requirement", "limit",
    "formula", "constraint", "expression", "quantity_value",
    "process", "form", "verdict", "evidence_record", "term",
    "ref", "map", "passport", "endpoint", "serve_binding",
    "monitor", "check", "projection"
  ]
}
```

**Documents declare the profile.** Every canonical Primmel document
begins with the LML prologue, `require "primmel/1.0"`, and the
`namespace primmel` declaration binding the prefix to the URI
`urn:primmel:vocab:`. A document that uses another profile declares
that profile too (section 19.6).

**Capabilities are declared, not guessed.** A capability declaration is
a `primmel::Capability` instance naming the profile version, the
constructs the provider supports, the evaluator, and the optional
semantics provider. A consumer negotiates against it:

```lml
instance "primmel-evaluator-ocl" primmel::Capability {
  name = "primmel-evaluator"
  version = "1.0"
  evaluator = "urn:primmel:evaluator:ocl"
  semantics_provider = "urn:primmel:evaluator:ocl"
  constructs = ["subject", "requirement", "limit", "formula", "constraint", "verdict"]
}
```

The negotiation rules are explicit:

| Condition | Outcome |
|---|---|
| required profile missing from the manifest | diagnostic `E-PROFILE-MISSING`; data preserved, execution refused |
| profile version incompatible with the manifest | diagnostic `E-PROFILE-VERSION`; refuse, never reinterpret |
| construct absent from the provider's capabilities | diagnostic `E-PROFILE-CONSTRUCT-UNKNOWN`; preserve data, mark unsupported |
| evaluator URN matches the local evaluator | execute the Primmel semantics |
| evaluator URN names a foreign evaluator | delegate through an adapter, or refuse with `E-PROFILE-FOREIGN-SEMANTICS` |

A refusal is always explicit and structured: diagnostic code, profile
name and version, namespace URI, and whether the data was preserved.
Silent reinterpretation is a conformance failure.

## 19.4 Expressions, limits, checks and quantities as profile data

In the bespoke surface, an expression was an opaque string
(`expression ocl{ ... }`) inside a keyword block. In canonical LML the
statement is structured profile data: context, stereotype, bound
inputs, body, output, source, and a structured expression AST whose
nodes carry the source text and spans. Other LML consumers can
preserve, diff and project the statement without parsing OCL.

```lml
instances Expressions {
  instance "measuring_range_coherent" primmel::Constraint {
    id = "measuring_range_coherent"
    context = "LoadCell"
    stereotype = "inv"
    body = "ocl{d_min >= e_min}"
    inputs = [ref:(InputBindings.d_min), ref:(InputBindings.e_min)]
    violation = "Minimum test load below E_min: the measuring range is misdeclared."
  }

  instance "e_l" primmel::Formula {
    id = "e_l"
    context = "LoadCell"
    stereotype = "derive"
    signature = "E_L : VerificationInterval"
    body = "ocl{(avg - ref) / f}"
    display = "E_L = (average test indication - reference indication) / f"
    inputs = [
      ref:(InputBindings.avg),
      ref:(InputBindings.ref),
      ref:(InputBindings.conversion_factor_f)
    ]
    output = { symbol = "e_l" unit = "v" quantity_kind = "verification_interval" }
    source = ["urn:oiml:pub:r:60-3:2021#clause-2.1.2"]
  }
}

instances InputBindings {
  instance "avg" primmel::InputBinding {
    name = "avg"
    binding = "self.test.avg_indication"
    from = "symbol:avg_indication"
  }
}
```

**Limits** are `primmel::Limit` instances: the expression reference
plus the declared `uses` anchor list. A requirement points at its
limit by reference, so the limit stays independently addressable:

```lml
instances Limits {
  instance "measuring_range_max" primmel::Limit {
    expression = ref:(Expressions.measuring_range_coherent_ast)
    uses = ["sample.test_context.d_max", "model.parameters.e_max"]
  }
}

instances Requirements {
  instance "measuring_range_max" primmel::Requirement {
    id = "/req/metrological/measuring-range-max"
    name = "Maximum load of the measuring range"
    modality = "shall"
    binds_to = ["sample.test_context.d_max", "model.parameters.e_max"]
    limit = ref:(Limits.measuring_range_max)
    source = ["urn:oiml:pub:r:60-1:2021#clause-5.2"]
  }
}
```

**Expression nodes** are `primmel::ExpressionNode` instances (kinds
`literal`, `identifier`, `navigation`, `binary_op`, `unary_op`, `call`,
`collection`, `conditional`) linked by `left`, `right` and `args`.
Every node keeps `source_text`; unknown node kinds and unknown
expression extensions are preserved, never dropped. The OCL body
remains available as `body` for the evaluator and for lossless
round-trip.

**Quantities, checks and calculations** follow the same shape:
`primmel::QuantityValue` carries `value`, `unit`, `uncertainty`,
`tolerance` and `kind`; `primmel::Check` and `primmel::AllowlistEntry`
carry the validation plan; `primmel::Calculation` and `primmel::Symbol`
bind derived values. No semantic evaluation is duplicated in LML: the
structures are inert data, and Primmel remains the evaluator.

Rules:

- every `body` expression parses at load time; closed-under-reference
  and `uses` coherence are unchanged;
- `output` carries the typed result for a `derive`; an `inv` body is
  Boolean and may carry `violation`;
- `inputs` and `uses` must agree with the identifiers the body names;
- the expression AST round-trips losslessly, including unknown
  extensions and source spans.

## 19.5 Package, fragment and map layouts

A canonical Primmel package is a directory of canonical LML documents.
The manifest keeps its filename, `package.primmel`, and its content is
now canonical LML: a single `primmel::Package` instance.

```text
oiml-r60/
  package.primmel          # canonical LML primmel::Package manifest
  model/                   # primary tier: subjects, attributes, capabilities
  entities/                # storable classes and registries
  specification/           # requirements, limits, formulas, tables, symbols
  execution/               # forms, subforms, test-report skeletons
  evaluation/              # processes, state machines, gateways, certificates
  terminology.lml          # terms, vocab_ref into the registers
  references.lml           # document references
  value-types.lml          # the value-type register
  layers.lml               # GENERATED include list, never edited
  fragments/               # canonical LML fragment documents (was .prd)
  maps/                    # canonical LML map documents (was .prm)
  l10n/                    # alternate spelling files, e.g. fra-Latn.lml
  payload/                 # codec exclusions shipped inside the package
```

| Artifact | Legacy | Canonical LML | Contents |
|---|---|---|---|
| package manifest | `package.primmel` with `package { ... }` | `package.primmel` with `primmel::Package` | identity, lifecycle, composition |
| model | `.prl` | `.lml` | profile instances and standard LML declarations |
| document / fragment | `.prd` | `fragments/*.lml` (`primmel::Document`, `primmel::Fragment`) | addressable clauses and sentences |
| map | `.prm` (JSON) | `maps/*.lml` (`primmel::Map`, `primmel::MapPair`) | compliance and provenance pairs with justification |
| localization | `l10n/<spelling>.prl` | `l10n/<spelling>.lml` (`primmel::Text`, `primmel::Spelling`) | alternate spellings, never replacing the default |
| workspace | `.pws/` | `.pws/` (records remain data; `manifest.yaml`) | execution records |

The package manifest in canonical LML:

```lml
lml "1.0"
require "primmel/1.0"

namespace primmel {
  uri "urn:primmel:vocab:"
  prefix "primmel"
}

instance "oiml_r60" primmel::Package {
  id = "oiml-r60"
  kind = "rec"
  title = "OIML R 60:2021, R 60 package"
  version = "2021"
  editions = ["2021", "2017", "2000", "1996"]
  base_urn = "urn:oiml:pub:r:60:2021"
  uses = [
    "iso-iec-17000", "iso-iec-17065", "iso-iec-17025",
    "iso-iec-17067", "oiml-cs", "oiml-smart-core",
    "oiml-smart-module-specimen-governance"
  ]
  requires = ["core", "subject-chain-entities", "party-entities"]
  supersedes = ["urn:oiml:pub:r:60:2017"]
  validity = { from = "2021-01-01" }
  status = "current"
  description = "Metrological regulation for load cells: requirements, test procedures, and test report forms."
  source_collection = "sources/r060/collection.yml"
  profile = ref:(Profiles.primmel)
}
```

**Fragments** are canonical LML documents in `fragments/`. A
`primmel::Document` instance carries the URN, the source extract and
its fragments; each `primmel::Fragment` carries the clause kind,
normativity, title and sentence references. The fragment address
`R60-1#clause-5.2/s2` resolves to the sentence instance, and linker
rule R27 resolves it exactly as it resolved `.prd` fragments.

**Maps** are canonical LML documents in `maps/`. A `primmel::Map`
instance carries its pairs, and each `primmel::MapPair` carries
`from`, `to`, `description`, `justification` and `coverage`. The map
is versioned independently of both endpoints, and the coverage
calculus runs over the same pairs as before.

**Includes and requires.** A canonical package uses LML `include`
statements for generated layer lists and `require` statements for
profile requirements. Cross-file references resolve by stable id, never
by path; an id defined twice in one package is a duplicate-id error.

## 19.6 Foreign-profile preservation

A document may carry data from profiles Primmel does not own:
Selagraph (`selm`, URI `https://www.selagraph.org/ns/selm#`) is the
canonical example, and the reserved `selagraph` alias names the same
namespace. Primmel processors preserve foreign-profile data losslessly
through every parse, format and dump operation, and they execute or
refuse the foreign semantics explicitly.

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
    name = "Maximum load of the measuring range"
    modality = "shall"
    binds_to = ["sample.test_context.d_max", "model.parameters.e_max"]
  }
}

// Foreign profile data: preserved byte-semantically, never dropped.
instances SelagraphDocuments {
  instance "doc" selm::Document {
    id = "doc"
    title = "Cross-profile document"
    sections = [ref:(SelagraphSections.scope)]
  }
}
```

| Rule | Requirement |
|---|---|
| parse | every declared namespace and instance is parsed, including unknown classes |
| preserve | foreign-profile declarations, instances, attributes, references and comments are re-emitted unchanged |
| round-trip | Primmel load then dump is a semantic fixed point over the foreign data |
| execute | foreign semantics are delegated to an adapter or refused with `E-PROFILE-FOREIGN-SEMANTICS`, never silently reinterpreted |
| diagnose | the refusal names the profile name and version, the namespace URI and the preserving outcome |

A foreign profile with no adapter is thus a first-class passenger: it
travels through Primmel formatting, diffing and package composition
untouched, and fails closed only when someone asks Primmel to execute
it. Chapter 20 shows the reciprocal direction, Selagraph preserving
the `primmel` profile.

## 19.7 Migration from `.prl`

The legacy `.prl` surface is accepted during an owner-approved
migration window. The migration is mechanical, one-to-one and
span-preserving: `primmel migrate <file>` reads `.prl`, emits canonical
LML, and reports every construct's profile class. The emitted document
is a fixed point on a second run.

| Legacy `.prl` construct | Canonical LML form |
|---|---|
| `package { id ... }` | `instance "id" primmel::Package { ... }` in `package.primmel` |
| `subject LoadCell { ... }` | `instance "load_cell" primmel::Subject { ... }` |
| `class Foo#data` / `data_class Foo` | standard LML `class Foo { attribute ... }` |
| `enum E { ... }` | standard LML `enum E { value ... }` |
| `requirement /req/... { ... }` | `instance "..." primmel::Requirement { id = "/req/..." ... }` |
| `limit { expression ocl{...} uses [...] }` | `instance "..." primmel::Limit { expression = ref:(...) uses = [...] }` |
| `derive e_l on LoadCell { ... }` | `instance "e_l" primmel::Formula { context = "LoadCell" stereotype = "derive" ... }` |
| `inv name on LoadCell { ... }` | `instance "name" primmel::Constraint { context = "LoadCell" stereotype = "inv" ... }` |
| `map_profile StdS { mapping { OpA -> StdS#Process5 } }` | `instance "std_s" primmel::Map { pairs = [ref:(MapPairs.op_a)] }` |
| `document R60-1 { fragment ... }` | `instance "r60_1" primmel::Document { ... }` in `fragments/r60-1.lml` |
| `ref report-format "urn:..."` | `instance "report_format" primmel::Ref { predicate = "report-format" target = "urn:..." }` |
| `text ... { spell fra-Latn "..." }` | `instance "..." primmel::Text { target = "..." spellings = [...] }` |
| `check pkg { ... }` | `instance "pkg" primmel::Check { ... }` |
| `allowlist_entry { ... }` | `instance "..." primmel::AllowlistEntry { ... }` |
| `projection x of pkg { ... }` | `instance "x" primmel::Projection { ... }` |
| `endpoint`, `serve`, `monitor` | `primmel::Endpoint`, `primmel::ServeBinding`, `primmel::Monitor` |
| `package` with `uses` / `requires` blocks | `primmel::Package` attributes with list values |

Example legacy input:

```text
package {
  id oiml-r60
  kind rec
  version "2021"
}

requirement /req/metrological/measuring-range-max {
  binds_to [sample.test_context.d_max, model.parameters.e_max]
  limit {
    expression ocl{ sample.test_context.d_max <= model.parameters.e_max }
    uses      [sample.test_context.d_max, model.parameters.e_max]
  }
}
```

The migration rules:

- **No semantic loss.** Every legacy construct maps to a declared
  profile class; an unmapped construct is an error with a source
  position, never a silent drop.
- **Comments, order and source spans survive.** Formatting the migrated
  document preserves authored comments and declaration order; repeated
  migration reaches the same bytes.
- **Legacy diagnostics carry hints.** A `.prl` input emits a migration
  notice naming the canonical target; a legacy keyword in a `.lml`
  document emits `E-LEGACY-SYNTAX` with the same hint.
- **The deprecation window is the owner's decision.** No date or
  removal version is set by tooling; the window is announced in a
  release note when the owner approves it.
- **No silent dual semantics.** During the window the loader accepts
  both surfaces; the canonical serializer emits canonical LML only.

The migration target of the legacy example above is:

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
    binds_to = ["sample.test_context.d_max", "model.parameters.e_max"]
    limit = ref:(Limits.measuring_range_max)
  }
}

instances Limits {
  instance "measuring_range_max" primmel::Limit {
    uses = ["sample.test_context.d_max", "model.parameters.e_max"]
  }
}
```

## 19.8 Conformance classes and validation rules

Four conformance classes are inherited from the canonical LML profile
contract and apply to every Primmel processor:

| Class | What it certifies |
|---|---|
| 1. Core LML conformance | the processor accepts canonical LML 1.0 core declarations |
| 2. Own-profile round-trip | a Primmel document parses, materializes and emits a canonical fixed point with no loss |
| 3. Foreign-profile preserve-and-round-trip | foreign-profile data survives parse and emit byte-semantically; execution is delegated or explicitly refused |
| 4. Executable-semantics capability | the profile manifest and capability declaration state the evaluator and constructs; unsupported requests fail with structured diagnostics |

Validation rules for a canonical Primmel document:

- **Prologue and profile.** A canonical document starts with
  `lml "1.0"`, requires `primmel/1.0`, and declares the `primmel`
  namespace with URI `urn:primmel:vocab:`.
- **Declared classes.** Every `primmel::` instance names a class in
  the profile model at the declared profile version; an unknown class
  or attribute is an error against the manifest, not a silent field.
- **References resolve.** Every `ref:(Collection.id)` names an
  instance in the document or an included file; dangling references
  fail the load.
- **Profile identity.** `package.primmel` carries one
  `primmel::Package` instance whose `profile` reference resolves to a
  `primmel::Profile` manifest; the manifest's name, version, namespace
  and URI match the document's require and namespace declarations.
- **Foreign data preserved.** A processor that does not own a profile
  emits its data unchanged and never drops unknown constructs; a
  foreign evaluator without adapter produces the structured refusal
  diagnostic.
- **Migration hints.** Legacy `.prl` input is accepted only during the
  migration window, emits canonical LML, and reports the canonical
  class for each migrated construct.
- **Canonical form is a fixed point.** Formatting the canonical output
  again produces identical bytes; comments, spans and declaration
  order survive the round-trip.

## 19.9 Summary

- Primmel is a canonical LML profile: LML core grammar is unchanged,
  and Primmel-greater constructs are versioned profile classes in the
  `primmel` namespace (URI `urn:primmel:vocab:`) with version `1.0`.
- The profile manifest is a `primmel::Profile` instance carrying name,
  version, namespace, URI, evaluator and constructs; documents declare
  the namespace and `require "primmel/1.0"`.
- Expressions, limits, checks, calculations and quantities are
  structured profile data (`primmel::Formula`, `primmel::Constraint`,
  `primmel::Limit`, `primmel::ExpressionNode`, `primmel::QuantityValue`)
  with source spans preserved; Primmel remains the only evaluator.
- Packages keep `package.primmel` (canonical LML `primmel::Package`);
  models are `.lml`; fragments live in `fragments/*.lml`; maps in
  `maps/*.lml`; localization in `l10n/*.lml`.
- Foreign profiles such as `selm` are preserved losslessly and their
  semantics delegated or refused explicitly.
- Migration from `.prl` is mechanical, span-preserving and
  fixed-point; the deprecation window is the owner's decision.

*Next: [Chapter 20, Primmel and Selagraph interoperability](20-selagraph-interop.md):
embedding Primmel profile models in Selagraph, projecting documents,
and preserving foreign profiles.*
