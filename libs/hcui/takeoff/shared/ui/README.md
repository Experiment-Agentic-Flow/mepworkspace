# hcui-takeoff-shared-ui

Shared presentational (pure UI) components used across multiple HCUI takeoff feature slices.

## Purpose

- Centralize reusable, style-focused, stateless components
- Avoid duplication across `estimate`, `graphical`, `split-window`, `summary`, etc.
- Provide stable primitives before promoting them to broader shared domains (if later warranted)

## Scope Rules

- No feature orchestration logic
- No direct data-access / NgRx feature store wiring
- Keep inputs/outputs explicit and well-typed
- Keep components OnPush where performance matters

## Tags

```
scope:hcui
type:ui
area:takeoff-shared
```

## Import Path

```
import { /* Component */ } from '@mep/hcui/takeoff/shared/ui';
```

## Adding Components

Generate within this library to ensure consistent style (SCSS, standalone components):

```
npx nx g @nx/angular:component my-widget --project=hcui-takeoff-shared-ui --standalone --style=scss --changeDetection=OnPush
```

(If you forget the flags, adjust manually—this library expects standalone components.)

## Testing

Run unit tests:

```
npx nx test hcui-takeoff-shared-ui
```

Add component specs close to the component file. Favor shallow tests for rendering + input/output behavior.

## When NOT to Add Here

Add to a feature library instead if:

- Only one feature currently needs it AND abstraction is unclear
- It requires feature-level state or orchestration
- It introduces side effects or domain-specific branching logic

Promote only after a second valid reuse emerges.

## Accessibility (a11y)

- Use semantic elements first
- Provide ARIA attributes only when semantics are insufficient
- Ensure keyboard navigation and focus handling

## Contribution Checklist

1. Named export added in `src/index.ts`
2. Inputs marked required where appropriate
3. Output event names in past-tense (e.g., `saved`, `closed`) if they indicate completion
4. No direct imports from other feature libs (enforce layering)
5. Add concise README section if introducing a new pattern

---

Generated with [Nx](https://nx.dev).
