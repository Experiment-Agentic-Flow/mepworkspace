// The promotion seam.
//   Sandbox    → binds the token to a MOCK adapter (local fixture).
//   Production → binds the SAME token to a REAL adapter in data-access, calling
//                PUT/DELETE /workshops/{workshopId} per WORKSHOP_CONFIGURATION_API_CONTRACT.md.
// Promotion is a PROVIDER SWAP; the leaf and the container do not change.
//
// CO-DESIGN THIS PORT WITH A DEVELOPER before promotion — see DEV-HANDOFF.md #4.

import { InjectionToken, Signal } from '@angular/core';
import { WorkshopListItemVm } from './workshop-list-item.view-model';

export interface WorkshopListDataPort {
  readonly workshops: Signal<WorkshopListItemVm[]>;
  readonly loading: Signal<boolean>;

  // Intents. Anything the sandbox cannot really do (e.g. surfacing a 409 conflict with an impact
  // summary) becomes a method that behaves simply in the mock and is implemented for real in
  // production — the leaf and container never know which implementation is behind the token.
  renameWorkshop(id: string, name: string): void;
  toggleActive(id: string, active: boolean): void;
  deleteWorkshop(id: string): void;
}

export const WORKSHOP_LIST_DATA_PORT = new InjectionToken<WorkshopListDataPort>('WORKSHOP_LIST_DATA_PORT');
