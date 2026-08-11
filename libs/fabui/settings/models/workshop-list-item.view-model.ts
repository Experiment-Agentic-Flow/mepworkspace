// The contract (type:model). Lives in `models` on purpose: the sandbox tier is lint-forbidden from
// importing data-access, but it CAN import type:model — so the sandbox can consume this contract
// while the boundary still walls it off from real state.
//
// Shape follows WORKSHOP_CONFIGURATION_API_CONTRACT.md's Workshop resource
// (`id`, `name`, `status: 'active' | 'inactive'`, `sortOrder`). `workAreaCount` and `activeLabel` are
// presentation already resolved upstream — the leaf must never derive them itself.

export type WorkshopStatus = 'active' | 'inactive';

/** Everything the workshop list item header leaf renders — fully resolved upstream. */
export interface WorkshopListItemVm {
  id: string; // stable, used for @for tracking and aria-label composition
  name: string;
  status: WorkshopStatus;
  activeLabel: string; // 'Active' | 'Inactive', pre-resolved from status
  workAreaCount: number;
  sortOrder: number;
}
