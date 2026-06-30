import { Component, signal, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDrag, CdkDropList, CdkDragHandle } from '@angular/cdk/drag-drop';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
  ModusWcCollapseComponent,
  ModusWcBadgeComponent,
  ModusWcChipComponent,
  ModusWcCardComponent,
  ModusWcSelectComponent,
  ModusWcSwitchComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import {
  RoutingRule,
  RoutingConditionType,
  Workshop,
  WorkArea,
  WorkshopStatus,
  ShopStructureService,
  WorkPackagesService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';

interface DeleteConfirmation {
  type: 'workshop' | 'workArea';
  id: string;
  name: string;
  workAreaCount?: number;
}

export interface WorkshopTreeNode {
  workshop: Workshop;
  workAreaNodes: WorkAreaTreeNode[];
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

export interface WorkAreaTreeNode {
  workArea: WorkArea;
  isEditing?: boolean;
  isNew?: boolean;
}

const COLOR_PALETTE = [
  '#0063a3', '#0e416c', '#1b7742', '#6a3d9a', '#c45100',
  '#b71c1c', '#00838f', '#4a148c', '#33691e', '#bf360c',
  '#1a237e', '#004d40',
];

const STATUS_OPTIONS = [
  { label: 'Active', value: 'active' },
  { label: 'Planning', value: 'planning' },
  { label: 'Maintenance', value: 'maintenance' },
  { label: 'Inactive', value: 'inactive' },
];

const ROUTING_CONDITION_OPTIONS = [
  { label: 'Material equals', value: 'material' },
  { label: 'Tag contains', value: 'tag' },
];

@Component({
  selector: 'fabui-settings-shop-structure',
  standalone: true,
  imports: [
    CommonModule,
    CdkDrag,
    CdkDropList,
    CdkDragHandle,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    ModusWcCollapseComponent,
    ModusWcBadgeComponent,
    ModusWcChipComponent,
    ModusWcCardComponent,
    ModusWcSelectComponent,
    ModusWcSwitchComponent,
    ModalComponent,
  ],
  templateUrl: './settings-shop-structure.component.html',
  styleUrls: ['./settings-shop-structure.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsShopStructureComponent {
  private toastService = inject(MepToastService);
  protected shopStructure = inject(ShopStructureService);
  private wpService = inject(WorkPackagesService);

  isMobileViewport = input<boolean>(false);

  readonly colorPalette = COLOR_PALETTE;
  readonly statusOptions = STATUS_OPTIONS;
  readonly routingConditionOptions = ROUTING_CONDITION_OPTIONS;
  expandedWorkshopIds = signal<Set<string>>(
    new Set(this.shopStructure.workshops().length > 0 ? [this.shopStructure.workshops()[0].id] : [])
  );

  editingState = signal<Map<string, { isEditing?: boolean; isNew?: boolean }>>(new Map());

  /** Tracks in-progress name edits by node ID -> current typed value */
  editingValues = signal<Map<string, string>>(new Map());

  /** Pending delete confirmation (null = modal hidden) */
  deleteConfirmation = signal<DeleteConfirmation | null>(null);

  /** Map of work area slug -> assigned WP count */
  /** Only counts work packages that have been released to the shop */
  workAreaWpCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const wp of this.wpService.workPackages()) {
      if (!wp.isReleasedToShop) continue;
      for (const slug of wp.workAreaSlugs ?? []) {
        counts.set(slug, (counts.get(slug) ?? 0) + 1);
      }
    }
    return counts;
  });

  /** ID of work area with routing rules panel expanded */
  expandedRoutingWorkAreaId = signal<string | null>(null);

  editingAreaRuleId = signal<string | null>(null);

  /** ID of the work area whose color palette is currently open */
  colorPickerOpenFor = signal<string | null>(null);

  treeData = computed<WorkshopTreeNode[]>(() => {
    const workshops = this.shopStructure.workshops();
    const expanded = this.expandedWorkshopIds();
    const editing = this.editingState();

    return workshops.map((workshop) => ({
      workshop,
      workAreaNodes: workshop.workAreas.map((workArea) => {
        const state = editing.get(workArea.id);
        return {
          workArea,
          isEditing: state?.isEditing ?? false,
          isNew: state?.isNew ?? false,
        };
      }),
      isExpanded: expanded.has(workshop.id),
      isEditing: editing.get(workshop.id)?.isEditing ?? false,
      isNew: editing.get(workshop.id)?.isNew ?? false,
    }));
  });

  // ============================================
  // WORKSHOP ACTIONS
  // ============================================

  onExpandedChange(workshopId: string, event: CustomEvent<{ expanded: boolean }>): void {
    const expanded = event.detail?.expanded ?? (event as unknown as { detail: boolean }).detail;
    this.expandedWorkshopIds.update((set) => {
      const next = new Set(set);
      if (expanded) next.add(workshopId);
      else next.delete(workshopId);
      return next;
    });
  }

  onAddWorkshop(): void {
    const id = this.shopStructure.generateWorkshopId();
    const sortOrder = this.shopStructure.workshops().length + 1;
    const newWorkshop = this.shopStructure.addWorkshop({
      id,
      slug: `workshop-${Date.now()}`,
      name: 'New Workshop',
      code: 'NEW',
      status: 'planning',
      sortOrder,
    });
    this.expandedWorkshopIds.update((set) => new Set([...set, newWorkshop.id]));
    this.editingValues.update((m) => new Map(m).set(newWorkshop.id, newWorkshop.name));
    this.editingState.update((m) => new Map(m).set(newWorkshop.id, { isEditing: true, isNew: true }));
  }

  onEditWorkshop(workshopNode: WorkshopTreeNode, event: Event): void {
    event.stopPropagation();
    this.editingValues.update((m) => new Map(m).set(workshopNode.workshop.id, workshopNode.workshop.name));
    this.editingState.update((m) => new Map(m).set(workshopNode.workshop.id, { isEditing: true }));
  }

  onSaveWorkshop(workshopNode: WorkshopTreeNode, event?: Event): void {
    event?.stopPropagation();
    const newName = this.editingValues().get(workshopNode.workshop.id) ?? '';
    if (!newName.trim()) {
      this.toastService.error('Workshop name cannot be empty');
      return;
    }
    this.shopStructure.updateWorkshop(workshopNode.workshop.id, { name: newName.trim() });
    this.editingValues.update((m) => { const next = new Map(m); next.delete(workshopNode.workshop.id); return next; });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workshopNode.workshop.id);
      return next;
    });
  }

  onCancelWorkshop(workshopNode: WorkshopTreeNode, event?: Event): void {
    event?.stopPropagation();
    if (workshopNode.isNew) {
      this.shopStructure.deleteWorkshop(workshopNode.workshop.id);
    }
    this.editingValues.update((m) => { const next = new Map(m); next.delete(workshopNode.workshop.id); return next; });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workshopNode.workshop.id);
      return next;
    });
  }

  onDeleteWorkshop(workshop: Workshop, event: Event): void {
    event.stopPropagation();
    this.deleteConfirmation.set({
      type: 'workshop',
      id: workshop.id,
      name: workshop.name,
      workAreaCount: workshop.workAreas.length,
    });
  }

  onWorkshopStatusChange(workshopId: string, event: Event): void {
    const value = (event as CustomEvent).detail as string;
    if (value) {
      this.shopStructure.updateWorkshop(workshopId, { status: value as WorkshopStatus });
    }
  }

  // ============================================
  // WORK AREA ACTIONS
  // ============================================

  onAddWorkArea(workshop: Workshop, event: Event): void {
    event.stopPropagation();
    const id = this.shopStructure.generateWorkAreaId();
    const sortOrder = workshop.workAreas.length + 1;
    const newWorkArea: WorkArea = {
      id,
      workshopId: workshop.id,
      slug: `work-area-${Date.now()}`,
      name: 'New Work Area',
      code: 'NEW',
      color: COLOR_PALETTE[sortOrder % COLOR_PALETTE.length],
      sortOrder,
      routingRules: [],
    };
    this.shopStructure.addWorkArea(newWorkArea);
    this.expandedWorkshopIds.update((set) => new Set([...set, workshop.id]));
    this.editingValues.update((m) => new Map(m).set(newWorkArea.id, newWorkArea.name));
    this.editingState.update((m) => new Map(m).set(newWorkArea.id, { isEditing: true, isNew: true }));
  }

  onNameInputChange(id: string, event: CustomEvent<string> | Event): void {
    this.editingValues.update((m) => new Map(m).set(id, extractModusValue(event)));
  }

  onEditWorkArea(workAreaNode: WorkAreaTreeNode): void {
    this.editingValues.update((m) => new Map(m).set(workAreaNode.workArea.id, workAreaNode.workArea.name));
    this.editingState.update((m) => new Map(m).set(workAreaNode.workArea.id, { isEditing: true }));
  }

  onSaveWorkArea(workAreaNode: WorkAreaTreeNode): void {
    const newName = this.editingValues().get(workAreaNode.workArea.id) ?? '';
    if (!newName.trim()) {
      this.toastService.error('Work area name cannot be empty');
      return;
    }
    this.shopStructure.updateWorkArea(workAreaNode.workArea.id, { name: newName.trim() });
    this.editingValues.update((m) => { const next = new Map(m); next.delete(workAreaNode.workArea.id); return next; });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workAreaNode.workArea.id);
      return next;
    });
  }

  onCancelWorkArea(workAreaNode: WorkAreaTreeNode): void {
    if (workAreaNode.isNew) {
      this.shopStructure.deleteWorkArea(workAreaNode.workArea.id);
    }
    this.editingValues.update((m) => { const next = new Map(m); next.delete(workAreaNode.workArea.id); return next; });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workAreaNode.workArea.id);
      return next;
    });
  }

  onDeleteWorkArea(workArea: WorkArea): void {
    this.deleteConfirmation.set({
      type: 'workArea',
      id: workArea.id,
      name: workArea.name,
    });
  }

  onConfirmDelete(): void {
    const pending = this.deleteConfirmation();
    if (!pending) return;

    if (pending.type === 'workshop') {
      this.shopStructure.deleteWorkshop(pending.id);
      this.expandedWorkshopIds.update((set) => {
        const next = new Set(set);
        next.delete(pending.id);
        return next;
      });
      this.editingState.update((m) => {
        const next = new Map(m);
        next.delete(pending.id);
        return next;
      });
      this.toastService.success(`Workshop "${pending.name}" has been deleted`);
    } else {
      this.shopStructure.deleteWorkArea(pending.id);
      this.editingState.update((m) => {
        const next = new Map(m);
        next.delete(pending.id);
        return next;
      });
      this.toastService.success(`Work area "${pending.name}" has been deleted`);
    }

    this.deleteConfirmation.set(null);
  }

  onCancelDelete(): void {
    this.deleteConfirmation.set(null);
  }

  // ============================================
  // COLOR PALETTE
  // ============================================

  toggleColorPicker(workAreaId: string, event: Event): void {
    event.stopPropagation();
    this.colorPickerOpenFor.update((current) => (current === workAreaId ? null : workAreaId));
  }

  selectColor(workAreaId: string, color: string): void {
    this.shopStructure.updateWorkArea(workAreaId, { color });
    this.colorPickerOpenFor.set(null);
  }

  onCustomColorChange(workAreaId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.shopStructure.updateWorkArea(workAreaId, { color: input.value });
    this.colorPickerOpenFor.set(null);
  }

  openNativeColorPicker(workAreaId: string): void {
    const el = document.getElementById(`native-color-${workAreaId}`) as HTMLInputElement;
    if (el) el.click();
  }

  // ============================================
  // DRAG & DROP
  // ============================================

  onWorkshopDrop(event: CdkDragDrop<WorkshopTreeNode[]>): void {
    if (event.previousIndex !== event.currentIndex) {
      this.shopStructure.reorderWorkshops(event.previousIndex, event.currentIndex);
    }
  }

  onWorkAreaDrop(workshopId: string, event: CdkDragDrop<WorkAreaTreeNode[]>): void {
    if (event.previousIndex !== event.currentIndex) {
      this.shopStructure.reorderWorkAreas(workshopId, event.previousIndex, event.currentIndex);
    }
  }

  // ============================================
  // HELPERS
  // ============================================

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'active':
        return 'success';
      case 'maintenance':
        return 'warning';
      case 'inactive':
        return 'danger';
      case 'planning':
      default:
        return 'secondary';
    }
  }

  getStatusText(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  }

  getWpCountForWorkArea(slug: string): number {
    return this.workAreaWpCounts().get(slug) ?? 0;
  }

  toggleRoutingPanel(workAreaId: string, event: Event): void {
    event.stopPropagation();
    this.expandedRoutingWorkAreaId.update((current) => (current === workAreaId ? null : workAreaId));
  }

  isRoutingExpanded(workAreaId: string): boolean {
    return this.expandedRoutingWorkAreaId() === workAreaId;
  }

  onAddWorkAreaRoutingRule(workArea: WorkArea, event: Event): void {
    event.stopPropagation();
    const rule: RoutingRule = {
      id: this.shopStructure.generateRuleId(),
      conditionType: 'material',
      conditionValue: '',
      targetWorkAreaSlug: workArea.slug,
      enabled: true,
      sortOrder: (workArea.routingRules?.length ?? 0) + 1,
    };
    this.shopStructure.addWorkAreaRoutingRule(workArea.id, rule);
    this.editingAreaRuleId.set(rule.id);
    this.expandedRoutingWorkAreaId.set(workArea.id);
  }

  onToggleWorkAreaRule(workAreaId: string, rule: RoutingRule): void {
    this.shopStructure.updateWorkAreaRoutingRule(workAreaId, rule.id, { enabled: !rule.enabled });
  }

  onWorkAreaRuleConditionTypeChange(workAreaId: string, ruleId: string, event: Event): void {
    const value = (event as CustomEvent).detail as string;
    if (value) {
      this.shopStructure.updateWorkAreaRoutingRule(workAreaId, ruleId, {
        conditionType: value as RoutingConditionType,
      });
    }
  }

  onWorkAreaRuleConditionValueChange(workAreaId: string, ruleId: string, event: CustomEvent<string> | Event): void {
    this.shopStructure.updateWorkAreaRoutingRule(workAreaId, ruleId, {
      conditionValue: extractModusValue(event),
    });
  }

  onDeleteWorkAreaRoutingRule(workAreaId: string, ruleId: string, event: Event): void {
    event.stopPropagation();
    this.shopStructure.deleteWorkAreaRoutingRule(workAreaId, ruleId);
  }

  onEditWorkAreaRule(ruleId: string, event: Event): void {
    event.stopPropagation();
    this.editingAreaRuleId.update((current) => (current === ruleId ? null : ruleId));
  }
}
