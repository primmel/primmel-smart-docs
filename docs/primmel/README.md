# Volume I, The Primmel Kernel

> **Foundation.** This volume operationalizes the IS–HAS–DOES modelling
> system proven in [Volume 0 (Foundation)](../foundation/README.md).
> Where Volume 0 proves the trichotomy is exhaustive, Volume I shows how
> Primmel turns it into a usable language. If a chapter here ever seems
> to introduce a ninth modelling term, it is a *materialized view*
> (Volume 0 §13), not a new primitive.

Primmel is a domain-specific language for representing SMART standards in
an **executable** form. A Primmel-modelled standard is a structured
artifact whose subjects, requirements, processes, data requirements and
evidential requirements are defined precisely enough that a computer can
validate them, query them, execute them, and reason about them.

Primmel v2 (formerly MMEL) established the four pillars, **data**,
**process**, **compliance**, **measurement**, and the artifact kinds
`.lml` / fragment / map / `.pws` (legacy `.prl` / `.prd` / `.prm`).
Primmel v3 keeps all of it and adds the layer the compliance use-case
always needed: **the subject**. Primmel is a canonical LML profile
(chapter 19); canonical LML is the interchange interface with Selagraph
and other LML tools (chapter 20).

## The v2 → v3 delta

| v2 (today) | v3 (this volume) |
|---|---|
| provisions as text + modality | **subjects** with a full anatomy (IS/HAS/DOES); requirements as constraints bound to subject aspects |
| processes as canvas nodes | processes as **recursive subjects**, abstract or executable, with state, registers, executors |
| one model kind | **reference vs implementation** model kinds, with mapping as the compliance relation |
| mapping coverage (full/minimal/partial) | same calculus, now machine-checked against typed anchor sets |
| data classes + registries | same, plus **quantities/units**, typed variables, tables/profiles, time primitives |
| models | **packages** with `uses` composition, modules, editions, model diff |
| references to clauses | clause + **fragment** provenance, document reconstruction, text-coverage audit |
|, | multilinguality (ISO 24229), interop projections (ReqIF, RDF/OWL, OpenCDD) |

## The chapter map

1. [Philosophy and tiers](01-philosophy-and-tiers.md), why executable
   standards; the design principles; the tier system that organizes every
   model; the four artifact kinds.
2. [Subjects](02-subjects.md), the center of the primary tier; the
   IS/HAS/DOES anatomy; the aspect catalog; what makes each aspect IS vs
   HAS vs DOES.
3. [Instantiation](03-instantiation.md), definition and instance; the
   subject chain; Sample as instance of Model; delegation.
4. [Processes](04-processes.md), abstract and executable processes;
   the classification facets (`activity_kind`, `segregation:`); the
   step vocabulary; executors; state; evidence.
5. [Mappings](05-mappings.md), reference and implementation models; the
   coverage calculus.
6. [Data and values](06-data-and-values.md), registries, variables,
   quantities, tables, time.
7. [Expressions](07-expressions.md), OCL as the one rule language.
8. [Packages](08-packages.md), composition, modules, editions,
   package-level classification (`scheme_type:`).
9. [Provenance and documents](09-provenance.md), fragments, canonical
   LML fragment documents, reconstruction.
10. [Multilinguality](10-multilingual.md), ISO 24229.
11. [Validation](11-validation.md), schemas, the linker, `primmel check`.
12. [Interop](12-interop.md), ReqIF, RDF/OWL, OpenCDD.
13. [Model diff and lifecycle](13-diff-and-lifecycle.md).
14. [Live twins and continuous compliance](14-live-twins.md), the
    runtime endgame: served instances, the monitor loop, the
    model-native passport.
15. [The model supply chain](15-model-supply-chain.md), manufacturer
    product reference models, mapped to the standard, consumed as
    abstract imports or live twins.
16. [Views and lenses](16-views-and-lenses.md), reading an
    implementation through a reference: the reference-shaped projection,
    the CoverageReport as lens, and the multi-reference composition
    fold.
17. [Twin certification](17-twin-certification.md), certifying the
    governed projection's fidelity: the three-layer stack (device, full
    twin, Primmel twin), the probe channel, the verdict chain, and the
    twin certificate with its surveillance regime.
18. [References and relations](18-references-and-relations.md), the
    unified `ref` construct: one typed triple for every citation and
    every cross-model relationship; the predicate registry; the legacy
    spellings it unifies; the edges that stay dedicated.
19. [Canonical LML and the Primmel profile](19-canonical-lml.md), the
    canonical LML syntax, the `primmel` profile model, manifests and
    capabilities, structured expressions, package/fragment/map layouts,
    foreign-profile preservation, and migration from `.prl`.
20. [Primmel and Selagraph interoperability](20-selagraph-interop.md),
    the capability and evaluator boundary, embedding Primmel models in
    Selagraph, projecting documents, and preserving the Selagraph
    profile in Primmel.

## The one-sentence summary

> A Primmel package models a **subject** (what it IS, HAS and DOES),
> constrains it (**requirements** bound to its aspects), exercises it
> (**processes**, tests that constrain inputs, conditions and state while
> observing outcomes), records the exhibition (**evidence** in registries),
> and judges it (**verdicts** re-executable against the evidence), with
> every element provenance-anchored to the source document and every
> implementation mapped to its reference.
