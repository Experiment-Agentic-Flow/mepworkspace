import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcCollapseComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem, LOOSE_COMPONENTS_COLOR } from '@hcworkspace/fabui-design/shared/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { AssemblyListItemComponent } from '../../../assemblies-tab/components/assembly-list/assembly-list-item.component';

@Component({
  selector: 'fabui-work-package-group-list-item',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcCollapseComponent,
    ModusWcIconComponent,
    ModusWcModalComponent,
    ModusWcTextInputComponent,
    AssemblyListItemComponent,
  ],
  templateUrl: './work-package-group-list-item.component.html',
  styleUrl: './work-package-group-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageGroupListItemComponent {
  readonly group = input.required<IFabItem>();
  readonly parentWorkPackage = input.required<IFabItem>();
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly assemblySubFocusId = input<string | null>(null);
  readonly looseComponentsActive = input<boolean>(false);
  readonly allowFabricationCreate = input<boolean>(true);
  readonly expanded = input<boolean>(true);
  /** When false, hide rename/delete (e.g. Focus page read-only). */
  readonly showGroupActions = input<boolean>(true);

  readonly assemblyClicked = output<IFabItem>();
  readonly assemblyEditRequested = output<IFabItem>();
  readonly assemblyOpenInFocusRequested = output<IFabItem>();
  readonly looseComponentsClicked = output<{ workPackageId: string; groupId: string; elementIds: string[] }>();
  readonly renameRequested = output<{ workPackageId: string; groupId: string; name: string }>();
  readonly deleteRequested = output<{ workPackageId: string; groupId: string }>();

  readonly looseComponentsColor = LOOSE_COMPONENTS_COLOR;

  readonly renameDraft = signal('');

  readonly wpTintColor = computed(() => {
    const base = this.parentWorkPackage().workPackageColor || '#6a6e79';
    return base + 'cc';
  });

  readonly assembliesInGroup = computed(() =>
    this.allAssemblies().filter((a) => a.workPackageGroupId === this.group().id)
  );

  readonly loosePartIds = computed(() => {
    const g = this.group();
    const loose = g.children?.find((c) => c.fabItemType === 'loose');
    const ids: string[] = [];
    for (const lc of loose?.children || []) {
      if (lc.fabItemType === 'lc' && lc.itemIds) ids.push(...lc.itemIds);
    }
    return ids;
  });

  readonly loosePartCount = computed(() => this.loosePartIds().length);

  protected renameModalId(): string {
    return `rename-group-${this.group().id}`;
  }

  protected deleteModalId(): string {
    return `delete-group-${this.group().id}`;
  }

  onAssemblyRowClick(assembly: IFabItem): void {
    this.assemblyClicked.emit(assembly);
  }

  onLooseCardClick(event: Event): void {
    event.stopPropagation();
    const ids = this.loosePartIds();
    if (ids.length === 0) return;
    this.looseComponentsClicked.emit({
      workPackageId: this.parentWorkPackage().id,
      groupId: this.group().id,
      elementIds: ids,
    });
  }

  openRenameModal(event: Event): void {
    event.stopPropagation();
    this.renameDraft.set(this.group().name);
    (document.getElementById(this.renameModalId()) as HTMLDialogElement | null)?.showModal();
  }

  onRenameInput(event: CustomEvent<string> | Event): void {
    this.renameDraft.set(extractModusValue(event));
  }

  onRenameConfirm(): void {
    const name = this.renameDraft().trim();
    if (!name) return;
    (document.getElementById(this.renameModalId()) as HTMLDialogElement | null)?.close();
    this.renameRequested.emit({
      workPackageId: this.parentWorkPackage().id,
      groupId: this.group().id,
      name,
    });
  }

  onRenameCancel(): void {
    (document.getElementById(this.renameModalId()) as HTMLDialogElement | null)?.close();
  }

  openDeleteModal(event: Event): void {
    event.stopPropagation();
    (document.getElementById(this.deleteModalId()) as HTMLDialogElement | null)?.showModal();
  }

  onDeleteConfirm(): void {
    (document.getElementById(this.deleteModalId()) as HTMLDialogElement | null)?.close();
    this.deleteRequested.emit({
      workPackageId: this.parentWorkPackage().id,
      groupId: this.group().id,
    });
  }

  onDeleteCancel(): void {
    (document.getElementById(this.deleteModalId()) as HTMLDialogElement | null)?.close();
  }
}
