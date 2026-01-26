---
name: Specs Section - Epic Overview & Milestones
description: Template for Epic Specs Overview and Milestones sections
---

# 1. Overview

- **Jira Ticket**: {JIRA_KEY}
- **Epic Goal**: High-level objective (what will be achieved across all stories)
- **Business Value**: What problems does this epic solve for stakeholders
- **Success Criteria**: Measurable outcomes for the epic completion
- **Priority**: Business priority level
- **Stakeholders**: Teams/roles involved
- **Estimated Complexity**: T-shirt size (XS=25, S=50, M=100, L=150, XL=200 story points)

## 2. Milestones & Timeline

**Milestone Structure**:

1. **{Milestone Name}** - {short description}
   - **Target Date**: {Sprint N or specific date}
   - **Acceptance Criteria**:
     - [ ] {Specific, testable criterion}
     - [ ] {Another criterion}

2. **{Next Milestone}** - {description}
   - **Target Date**: {Sprint N or specific date}
   - **Acceptance Criteria**:
     - [ ] {Specific, testable criterion}
     - [ ] {Another criterion}

**Note**: Structure milestones to show progression toward epic completion, with clear dependencies noted between milestones.

### 3. Dependencies & Impacted Areas

**Affected Applications**:

- `apps/{app-name}` - {reason affected}

**Affected Libraries** (per Nx layering):

- `libs/{domain}/{feature}/feature` - {reason affected}
- `libs/{domain}/{feature}/data-access` - {reason affected}
- `libs/{domain}/{feature}/ui` - {reason affected}

**Impacted Teams**:

- {Team Name}: {Responsibility}

**External Dependencies**:

- {Third-party services or platforms affected}
- {Breaking changes or integrations required}
