---
name: mermaid
description: 'Generate Mermaid diagrams from architecture documents. Use when: creating sequence diagrams, component diagrams, flowcharts, or any visual from impact maps, HLD, or design docs. Keywords: mermaid, diagram, sequence, flow, component, architecture, visual.'
argument-hint: 'describe the diagram to generate or reference a design document'
---

# Mermaid Diagram Generation

## When to Use

- Visualize component relationships from a high-level design
- Create sequence diagrams for end-to-end flows (e.g. booking journey)
- Generate flowcharts for decision logic or workflows
- Produce architecture overviews from impact maps or design docs

## Procedure

1. **Read the source document** provided as input (impact map, HLD, requirements, etc.).
2. **Identify the diagram type** that best fits the request:
   - `sequenceDiagram` — for user journeys, API call flows, async messaging
   - `graph TD` / `graph LR` — for component relationships, module dependencies
   - `flowchart` — for decision logic, branching workflows
   - `C4Context` / `C4Container` — for system context or container views
3. **Generate the Mermaid code block** using these conventions:
   - Use clear, short node labels (e.g. `Booking API`, `Email Service`)
   - Group related nodes with `subgraph` where it reduces clutter
   - Distinguish sync (solid arrows `-->`) from async (dotted arrows `-.->`) interactions in `graph`/`flowchart` diagrams
   - In `sequenceDiagram`, use the arrow reference below — **never use `-.)` which is invalid syntax**
   - Add notes (`Note right of ...`) for important constraints or SLAs
4. **Wrap output** in a fenced code block with ` ```mermaid ` so it renders in Markdown.
5. If multiple diagrams are needed, produce each one with a short heading explaining what it shows.

## Style Guidelines

- Prefer **vertical layout** (`TD`) for hierarchical views, **left-to-right** (`LR`) for flows.
- Keep diagrams under ~20 nodes; split into multiple diagrams if larger.
- Use participant aliases in sequence diagrams for readability.
- Label edges with the action or message name.

## Sequence Diagram Arrow Reference

| Arrow  | Meaning                                                 |
| ------ | ------------------------------------------------------- |
| `->>`  | Solid line with filled arrowhead (sync request)         |
| `-->>` | Dotted line with filled arrowhead (sync response)       |
| `-)`   | Solid line with open arrowhead (async fire-and-forget)  |
| `--)`  | Dotted line with open arrowhead (async fire-and-forget) |
| `-x`   | Solid line with cross (failed/lost message)             |
| `--x`  | Dotted line with cross                                  |

**Do NOT use `-.)` — it is invalid Mermaid syntax and causes parse errors.**

## Pre-Write Validation

Run these checks on every Mermaid block **before** writing it to a file. Fix any failure before proceeding — do not write a broken diagram and rely on the reader to notice.

### 1. Node label syntax

- Every `[label]`, `(label)`, `{label}`, and `((label))` must have its bracket/paren **closed**.
- Special characters inside labels that break the parser: unescaped `"` and `:`. Either quote the entire label (`["my label: x"]`) or replace `:` with a safe substitute (e.g., a dash).

### 2. Arrow syntax

- For `sequenceDiagram`: use only the arrows in the Arrow Reference table above. `-.)` is explicitly invalid — use `-)` (async solid) instead.
- For `graph` / `flowchart`: arrows are `-->`, `---`, `-.->`, `==>`. Do not invent variants.
- Check that every `-->|label|` edge label is closed with `|`.

### 3. Subgraph closure

- Every `subgraph` must have a matching `end`. Count opens vs. closes before writing.

### 4. Complexity fallback

- If the diagram exceeds **~20 nodes** (consistent with the style guideline above), use a text outline instead:
  ```
  [Diagram available on request — exceeds 20-node limit]
  Component A → Component B → Component C …
  ```
  Note the fallback in the artifact so a reader can request the full diagram.

### 5. Quick self-check before writing

- [ ] All brackets and parentheses closed
- [ ] No unescaped `"` or `:` inside node labels
- [ ] No invalid arrow variants (`-.)`, `-->|unclosed label`)
- [ ] All `subgraph` blocks have `end`
- [ ] Node count ≤ ~20 (or fallback applied)

---

## Example

```mermaid
sequenceDiagram
    participant Owner
    participant API as Booking API
    participant DB as Database
    participant Queue as Message Queue
    participant Email as Email Service

    Owner->>API: POST /bookings
    API->>DB: Reserve slot (optimistic lock)
    DB-->>API: Confirmed
    API-->>Owner: 200 Booking Confirmed
    API--)Queue: BookingConfirmed event
    Queue--)Email: Send confirmation
    Email-->>Queue: Delivered
```
