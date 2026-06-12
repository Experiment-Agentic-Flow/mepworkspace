---
name: specs-backend-discovery-checklist
description: Checklist for determining whether Backend Service Discovery is required. Variants provided for Story/Bug, Epic, and Spike issue types. Produces a Yes/No decision that gates Step 4 (Backend Service Discovery) in all Tech Researcher agents.
---

# Backend Service Discovery — Required Checklist

Evaluate the checklist for the current issue type. Record the decision at the top of the Technical Context as `Backend services required: Yes|No`. This decision gates Step 4 and cannot be skipped.

**If ALL items are No** → `Backend services required: No` (skip Backend Service Discovery)  
**If ANY item is Yes** → `Backend services required: Yes` (MUST execute Backend Service Discovery)

---

## Story / Task / Bug / Regression Bug

- [ ] Feature reads data from API endpoints?
- [ ] Feature writes/updates/deletes data via API?
- [ ] Feature modifies existing DTOs or interfaces?
- [ ] Feature adds new data models or entity types?
- [ ] Feature changes API request/response structures?
- [ ] Feature modifies authentication headers/scopes?
- [ ] Feature integrates with new backend service?
- [ ] Feature requires database schema changes?
- [ ] Bug involves an API response, payload, or DTO mismatch?
- [ ] Bug is triggered by a backend data change or schema migration?
- [ ] Fix requires modifying an API call, header, or authentication scope?

---

## Epic

- [ ] Epic includes features that read/write data across multiple stories?
- [ ] Epic requires new shared data models or API contracts?
- [ ] Epic modifies authentication/authorization patterns globally?
- [ ] Any child story reads data from API endpoints?
- [ ] Any child story writes/updates/deletes data via API?
- [ ] Epic integrates with new backend service(s)?

---

## Spike

- [ ] Spike investigates API endpoint feasibility?
- [ ] Spike validates data model compatibility?
- [ ] Spike explores authentication/authorization patterns?
- [ ] Spike requires real API calls to validate hypotheses?
