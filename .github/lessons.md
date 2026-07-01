# Workspace Lessons

Lessons captured automatically by the Implementation Workflow Orchestrator after confirmed correction events (user correction mid-run, test failure from a code pattern mistake, or Angular Reviewer fix accepted). App-scoped lessons live in `apps/{app}/.github/lessons.md`; cross-cutting patterns go here.

Each entry follows the format: `**[Situation]**: [Mistake or pattern] → [Rule to apply next time]`

---

**[NgRx selector in template]**: Used a store selector directly in a component template instead of routing it through a facade method → Always expose store state via facade methods; components must not import or call selectors directly.
