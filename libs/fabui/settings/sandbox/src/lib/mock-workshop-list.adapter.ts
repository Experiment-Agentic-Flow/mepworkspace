// The adapter resolves raw fixture entities into the view-model the leaf renders (activeLabel is
// pre-resolved, never derived in the leaf). This resolution is disposable: at promotion a real
// adapter in data-access does the same job over GET/PUT/DELETE /workshops, and the leaf is unchanged.

import { computed, Injectable, signal } from '@angular/core';
import { WorkshopListDataPort, WorkshopListItemVm } from '@hcworkspace/fabui/settings/models';
import { TYPICAL_WORKSHOPS, WorkshopFixtureEntity } from './workshop-list.fixture';

function toVm(entity: WorkshopFixtureEntity): WorkshopListItemVm {
  return {
    id: entity.id,
    name: entity.name,
    status: entity.status,
    activeLabel: entity.status === 'active' ? 'Active' : 'Inactive',
    workAreaCount: entity.workAreaCount,
    sortOrder: entity.sortOrder,
  };
}

@Injectable()
export class MockWorkshopListAdapter implements WorkshopListDataPort {
  private readonly entities = signal<WorkshopFixtureEntity[]>(TYPICAL_WORKSHOPS);

  readonly loading = signal(false).asReadonly(); // flip to demo the designed loading state

  readonly workshops = computed<WorkshopListItemVm[]>(() =>
    [...this.entities()].sort((a, b) => a.sortOrder - b.sortOrder).map(toVm)
  );

  renameWorkshop(id: string, name: string): void {
    this.entities.update((list) => list.map((ws) => (ws.id === id ? { ...ws, name } : ws)));
  }

  toggleActive(id: string, active: boolean): void {
    this.entities.update((list) =>
      list.map((ws) => (ws.id === id ? { ...ws, status: active ? 'active' : 'inactive' } : ws))
    );
  }

  deleteWorkshop(id: string): void {
    this.entities.update((list) => list.filter((ws) => ws.id !== id));
  }

  /** Sandbox-only affordance for the demo scenario switcher — not part of the port contract. */
  loadScenario(entities: WorkshopFixtureEntity[]): void {
    this.entities.set(entities);
  }
}
