import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcCheckboxComponent,
  ModusWcCollapseComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { WorkPackageGroupFormData } from './work-package-group-form.models';

/**
 * Group creation form that stays in sync with the 3D viewer selection.
 *
 * The viewer selection is the single source of truth:
 *   - An assembly row is ticked when ALL its element ids are present in the viewer selection.
 *   - A loose-component row is ticked when its element id is present in the viewer selection.
 *
 * Toggling a checkbox emits `selectionToggleRequested` with the element ids that should be
 * added to or removed from the viewer selection. The parent owns the viewer + facade state
 * and propagates changes back via `selectedElementIds`, which keeps both sides in sync.
 */
@Component({
  selector: 'fabui-work-package-group-form',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcCheckboxComponent,
    ModusWcCollapseComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
    ModusWcTextInputComponent,
  ],
  templateUrl: './work-package-group-form.component.html',
  styleUrl: './work-package-group-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageGroupFormComponent {
  readonly workPackageId = input.required<string>();
  readonly allAssemblies = input<IFabItem[]>([]);
  /** Ungrouped loose element IDs available to assign to the new group */
  readonly availableLooseElementIds = input<string[]>([]);
  /** Current viewer selection — drives checkbox state. */
  readonly selectedElementIds = input<string[]>([]);
  readonly loading = input<boolean>(false);

  readonly formSubmitted = output<WorkPackageGroupFormData>();
  readonly cancelRequested = output<void>();
  readonly clearSelectionRequested = output<void>();
  /** Emitted when the user ticks/unticks a checkbox; parent updates the viewer selection. */
  readonly selectionToggleRequested = output<{ toAdd?: string[]; toRemove?: string[] }>();

  readonly groupName = signal('');
  readonly assemblySearch = signal('');

  readonly ungroupedWpAssemblies = computed(() => {
    const wpId = this.workPackageId();
    return this.allAssemblies().filter((a) => a.workPackageId === wpId && !a.workPackageGroupId);
  });

  readonly filteredAssemblies = computed(() => {
    const q = this.assemblySearch().toLowerCase().trim();
    const list = this.ungroupedWpAssemblies();
    if (!q) return list;
    return list.filter((a) => a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q));
  });

  /** Assemblies whose entire element set is currently selected in the viewer. */
  readonly selectedAssemblyIds = computed(() => {
    const sel = new Set(this.selectedElementIds());
    const result = new Set<string>();
    if (sel.size === 0) return result;
    for (const a of this.ungroupedWpAssemblies()) {
      if (!a.itemIds?.length) continue;
      if (a.itemIds.every((id) => sel.has(id))) result.add(a.id);
    }
    return result;
  });

  /** Loose element ids currently selected in the viewer (intersected with the available pool). */
  readonly selectedLooseIds = computed(() => {
    const sel = new Set(this.selectedElementIds());
    const available = new Set(this.availableLooseElementIds());
    const result = new Set<string>();
    for (const id of sel) {
      if (available.has(id)) result.add(id);
    }
    return result;
  });

  readonly assemblyRows = computed(() => {
    const selected = this.selectedAssemblyIds();
    return this.filteredAssemblies().map((assembly) => ({
      assembly,
      checked: selected.has(assembly.id),
    }));
  });

  onNameChange(event: CustomEvent<string> | Event): void {
    this.groupName.set(extractModusValue(event));
  }

  onAssemblySearchChange(event: CustomEvent<string> | Event): void {
    this.assemblySearch.set(extractModusValue(event));
  }

  onToggleAssembly(assembly: IFabItem): void {
    if (!assembly.itemIds?.length) return;
    if (this.selectedAssemblyIds().has(assembly.id)) {
      this.selectionToggleRequested.emit({ toRemove: [...assembly.itemIds] });
    } else {
      this.selectionToggleRequested.emit({ toAdd: [...assembly.itemIds] });
    }
  }

  onToggleLoose(elementId: string): void {
    if (this.selectedLooseIds().has(elementId)) {
      this.selectionToggleRequested.emit({ toRemove: [elementId] });
    } else {
      this.selectionToggleRequested.emit({ toAdd: [elementId] });
    }
  }

  onSubmit(): void {
    const name = this.groupName().trim();
    if (!name) return;
    this.formSubmitted.emit({
      name,
      assemblyIds: [...this.selectedAssemblyIds()],
      elementIds: [...this.selectedLooseIds()],
    });
  }

  onCancel(): void {
    this.cancelRequested.emit();
  }
}
