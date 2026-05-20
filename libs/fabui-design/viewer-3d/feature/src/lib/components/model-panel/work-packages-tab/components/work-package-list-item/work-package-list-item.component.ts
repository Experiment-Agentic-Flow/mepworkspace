import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { formatDate as formatDateHelper } from '@hcworkspace/fabui-design/shared/util';
import { IFabItem, LOOSE_COMPONENTS_COLOR } from '@hcworkspace/fabui-design/shared/data-access';
import { STATUS_CONFIG, StatusConfig } from '@hcworkspace/fabui-design/work-packages/data-access';
import { AssemblyListItemComponent } from '../../../assemblies-tab/components/assembly-list/assembly-list-item.component';
import {
  AssemblyFormComponent,
  AssemblyFormData,
} from '../../../assemblies-tab/components/assembly-form/assembly-form.component';
import { WorkPackageGroupListItemComponent } from '../work-package-group-list-item/work-package-group-list-item.component';

@Component({
  selector: 'fabui-work-package-list-item',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcModalComponent,
    AssemblyListItemComponent,
    AssemblyFormComponent,
    WorkPackageGroupListItemComponent,
  ],
  templateUrl: './work-package-list-item.component.html',
  styleUrl: './work-package-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageListItemComponent {
  // Inputs
  readonly workPackage = input.required<IFabItem>();
  readonly isActive = input<boolean>(false);
  readonly isHighlighted = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly isFocused = input<boolean>(false);
  readonly showActions = input<boolean>(true);
  readonly assemblyCount = input<number>(0);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly assemblySubFocusId = input<string | null>(null);
  readonly looseComponentsActive = input<boolean>(false);
  /** When set, the matching group's loose-components row is highlighted instead of the WP-level loose row. */
  readonly looseActiveGroupId = input<string | null>(null);
  readonly allowFabricationCreate = input<boolean>(true);
  readonly showInlineAssemblyForm = input<boolean>(false);
  readonly assemblyFormSelectedCount = input<number>(0);
  readonly assemblyFormSelectedElementIds = input<string[]>([]);
  readonly assemblyFormLoosePartToWpMap = input<Record<string, string>>({});
  readonly assemblyFormWorkPackages = input<IFabItem[]>([]);
  readonly assemblyFormLoading = input<boolean>(false);
  readonly assemblyFormEditingAssembly = input<IFabItem | null>(null);

  /** Bar color for the Loose Components row (WP Focus). */
  readonly looseComponentsColor = LOOSE_COMPONENTS_COLOR;

  // Outputs
  readonly itemClicked = output<IFabItem>();
  /** Ghost non-WP content and emphasize this WP in the viewer (vs card click = expand + zoom only). */
  readonly focusInViewerRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();
  readonly assemblyClicked = output<IFabItem>();
  readonly assemblySelected = output<IFabItem>();
  readonly assemblyEditRequested = output<IFabItem>();
  readonly assemblyDeleteRequested = output<IFabItem>();
  readonly assemblyOpenInFocusRequested = output<IFabItem>();
  readonly createAssemblyRequested = output<string>();
  readonly looseComponentsClicked = output<{ workPackageId: string; elementIds: string[] }>();
  readonly createAssemblyFromLooseRequested = output<string>();
  readonly assemblyFormSubmitted = output<AssemblyFormData>();
  readonly assemblyFormCancelRequested = output<void>();
  readonly startCreateGroupRequested = output<IFabItem>();
  readonly groupRenameRequested = output<{ workPackageId: string; groupId: string; name: string }>();
  readonly groupDeleteRequested = output<{ workPackageId: string; groupId: string }>();
  readonly groupLooseComponentsClicked = output<{
    workPackageId: string;
    groupId: string;
    elementIds: string[];
  }>();

  // Computed
  readonly statusConfig = computed((): StatusConfig | null => {
    const status = this.workPackage().fabDataWorkPackage?.status;
    if (!status) return null;
    return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? null;
  });

  readonly groupsInWp = computed(() => {
    const wp = this.workPackage();
    return (wp.children || []).filter((c) => c.fabItemType === 'group');
  });

  readonly loosePartIds = computed(() => {
    const wp = this.workPackage();
    const ids: string[] = [];
    if (wp.children) {
      const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        for (const lc of looseContainer.children) {
          if (lc.fabItemType !== 'lc') continue;
          if (lc.workPackageGroupId) continue;
          if (lc.itemIds) ids.push(...lc.itemIds);
        }
      }
    }
    return ids;
  });

  readonly loosePartCount = computed(() => this.loosePartIds().length);

  readonly containedAssemblies = computed(() => {
    const wpId = this.workPackage().id;
    return this.allAssemblies().filter((a) => a.workPackageId === wpId && !a.workPackageGroupId);
  });

  readonly looseRowVisible = computed(() => this.loosePartCount() > 0);

  private get modalId(): string {
    return 'delete-wp-' + this.workPackage().id;
  }

  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId) as HTMLDialogElement | null;
  }

  formatDateRange(): string {
    const wp = this.workPackage();
    const start = formatDateHelper(wp.startDate);
    const end = formatDateHelper(wp.deliveryDate);
    if (start && end) return `${start} - ${end}`;
    if (start) return `From ${start}`;
    if (end) return `Due ${end}`;
    return 'No dates set';
  }

  onItemClick(): void {
    if (!this.disabled()) {
      this.itemClicked.emit(this.workPackage());
    }
  }

  onOpenInFocus(event: Event): void {
    event.stopPropagation();
    this.openInFocusRequested.emit(this.workPackage());
  }

  onFocusInViewer(event: Event): void {
    event.stopPropagation();
    this.focusInViewerRequested.emit(this.workPackage());
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.editRequested.emit(this.workPackage());
  }

  onDeleteClick(event: Event): void {
    event.stopPropagation();
    this.getDialogEl()?.showModal();
  }

  onDeleteConfirm(): void {
    this.getDialogEl()?.close();
    this.deleteRequested.emit(this.workPackage());
  }

  onDeleteCancel(): void {
    this.getDialogEl()?.close();
  }

  onDeleteModalClose(): void {
    // Modal closed via ESC or backdrop click — no action needed
  }

  onAssemblyClicked(assembly: IFabItem): void {
    this.assemblyClicked.emit(assembly);
    this.assemblySelected.emit(assembly);
  }

  onAssemblySelected(assembly: IFabItem): void {
    this.assemblySelected.emit(assembly);
  }

  onAssemblyEdit(assembly: IFabItem): void {
    this.assemblyEditRequested.emit(assembly);
  }

  onAssemblyDelete(assembly: IFabItem): void {
    this.assemblyDeleteRequested.emit(assembly);
  }

  onAssemblyOpenInFocus(assembly: IFabItem): void {
    this.assemblyOpenInFocusRequested.emit(assembly);
  }

  onCreateAssembly(): void {
    this.createAssemblyRequested.emit(this.workPackage().id);
  }

  onLooseComponentsClicked(event: Event): void {
    event.stopPropagation();
    const elementIds = this.loosePartIds();
    if (elementIds.length === 0) return;
    this.looseComponentsClicked.emit({ workPackageId: this.workPackage().id, elementIds });
  }

  onLooseCardClick(event: Event): void {
    if (this.loosePartCount() === 0) return;
    this.onLooseComponentsClicked(event);
  }

  onCreateAssemblyFromLoose(): void {
    this.createAssemblyFromLooseRequested.emit(this.workPackage().id);
  }

  onCreateGroup(): void {
    this.startCreateGroupRequested.emit(this.workPackage());
  }
}
