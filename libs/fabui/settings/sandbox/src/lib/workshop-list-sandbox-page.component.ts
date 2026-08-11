/**
 * DISPOSABLE — deleted at promotion. Composes the WorkshopListItemHeaderComponent leaf into a
 * demo list, owning the view state the original settings-shop-structure component kept in its
 * `editingState` / `editingValues` maps: which workshop (if any) is mid-rename, and its draft name.
 *
 * Container-shaped, leaf-risk: local view state + composition + interactivity, but no
 * data-access / NgRx store / router.
 */
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { WORKSHOP_LIST_DATA_PORT } from '@hcworkspace/fabui/settings/models';
import { WorkshopDeleteConfirmModalComponent, WorkshopListItemHeaderComponent } from '@hcworkspace/fabui/settings/ui';
import { MockWorkshopListAdapter } from './mock-workshop-list.adapter';
import { EDGE_CASE_WORKSHOPS, EMPTY_WORKSHOPS, TYPICAL_WORKSHOPS } from './workshop-list.fixture';
import { provideWorkshopListSandboxMock } from './workshop-list-sandbox.providers';

type ScenarioId = 'typical' | 'empty' | 'edge-case';

@Component({
  selector: 'fabui-workshop-list-sandbox-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModusWcButton, ModusWcIcon, WorkshopDeleteConfirmModalComponent, WorkshopListItemHeaderComponent],
  // BIND THE PORT HERE — never on the route. See DEV-HANDOFF.md #2.
  providers: [provideWorkshopListSandboxMock()],
  templateUrl: './workshop-list-sandbox-page.component.html',
  styleUrl: './workshop-list-sandbox-page.component.scss',
})
export class WorkshopListSandboxPageComponent {
  /** The ONLY permitted injection in the safe tier: the data-port token, bound by the providers above. */
  protected readonly port = inject(WORKSHOP_LIST_DATA_PORT);
  /** Sandbox-only: the concrete mock, for the scenario switcher below — never part of the port contract. */
  private readonly mock = inject(MockWorkshopListAdapter);

  // Local view state — signals only. Mirrors the original's editingState/editingValues maps, but for
  // one workshop at a time (this leaf renders one workshop header, not a whole tree).
  protected readonly editingId = signal<string | null>(null);
  protected readonly draftName = signal('');
  protected readonly scenario = signal<ScenarioId>('typical');

  // Delete confirmation — a container-level concern the header leaf's `deleteWorkshop` intent does
  // not know about. Mirrors the shared `fabui-modus-wc-modal` delete-confirm pattern used elsewhere
  // in fabui (see work-packages-tab.component.html). See DEV-HANDOFF.md #4: the real container maps
  // a 409 impact-summary response to this same dialog; here it is just a confirm step in front of
  // the mock port's `deleteWorkshop`.
  protected readonly pendingDeleteId = signal<string | null>(null);
  protected readonly pendingDeleteWorkshop = computed(() => {
    const id = this.pendingDeleteId();
    return id ? (this.port.workshops().find((workshop) => workshop.id === id) ?? null) : null;
  });

  protected onEditStart(id: string, currentName: string): void {
    this.editingId.set(id);
    this.draftName.set(currentName);
  }

  protected onDeleteRequested(id: string): void {
    this.pendingDeleteId.set(id);
  }

  protected onDeleteConfirm(): void {
    const id = this.pendingDeleteId();
    if (id) {
      this.port.deleteWorkshop(id);
    }
    this.pendingDeleteId.set(null);
  }

  protected onDeleteCancel(): void {
    this.pendingDeleteId.set(null);
  }

  protected onRenameCommit(id: string): void {
    const name = this.draftName().trim();
    if (name) {
      this.port.renameWorkshop(id, name);
    }
    this.editingId.set(null);
  }

  protected onRenameCancel(): void {
    this.editingId.set(null);
  }

  protected setScenario(id: ScenarioId): void {
    this.scenario.set(id);
    this.editingId.set(null);
    const entities = id === 'typical' ? TYPICAL_WORKSHOPS : id === 'empty' ? EMPTY_WORKSHOPS : EDGE_CASE_WORKSHOPS;
    this.mock.loadScenario(entities);
  }
}
