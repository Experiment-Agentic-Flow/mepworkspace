import { Component, signal, computed, inject, input, ChangeDetectionStrategy, ViewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDrag, CdkDropList, CdkDragHandle } from '@angular/cdk/drag-drop';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
  ModusWcCollapseComponent,
  ModusWcBadgeComponent,
  ModusWcCardComponent,
  ModusWcSwitchComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ModalComponent,
  ModusWcSidePanelComponent,
  SidePanelHeaderAction,
} from '@hcworkspace/fabui-design/shared/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Workshop, WorkArea, ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { extractModusBooleanValue } from '@hcworkspace/fabui-design/shared/util';
import { ShopStructureDiagramComponent } from './shop-structure-diagram.component';
import { WorkAreaDetailPanelComponent } from './work-area-detail-panel.component';
import { SettingsShopSetupNavigationService, WorkAreaPanelTab } from './settings-shop-setup-navigation.service';

interface DeleteConfirmation {
  type: 'workshop' | 'workArea';
  id: string;
  name: string;
  workAreaCount?: number;
}

export interface WorkshopTreeNode {
  workshop: Workshop;
  workAreaNodes: WorkAreaTreeNode[];
  draftName: string;
  isExpanded: boolean;
  isEditing?: boolean;
  isNew?: boolean;
}

export interface WorkAreaTreeNode {
  workArea: WorkArea;
  draftName: string;
  isEditing?: boolean;
  isNew?: boolean;
}

const COLOR_PALETTE = [
  '#0063a3',
  '#0e416c',
  '#1b7742',
  '#6a3d9a',
  '#c45100',
  '#b71c1c',
  '#00838f',
  '#4a148c',
  '#33691e',
  '#bf360c',
  '#1a237e',
  '#004d40',
];

const DETAIL_PANEL_WIDTH = 380;

@Component({
  selector: 'fabui-settings-shop-structure',
  standalone: true,
  imports: [
    CommonModule,
    CdkDrag,
    CdkDropList,
    CdkDragHandle,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    ModusWcCollapseComponent,
    ModusWcBadgeComponent,
    ModusWcCardComponent,
    ModusWcSwitchComponent,
    ModalComponent,
    ModusWcSidePanelComponent,
    ShopStructureDiagramComponent,
    WorkAreaDetailPanelComponent,
  ],
  templateUrl: './settings-shop-structure.component.html',
  styleUrls: ['./settings-shop-structure.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsShopStructureComponent {
  private toastService = inject(MepToastService);
  protected shopStructure = inject(ShopStructureService);
  private shopSetupNav = inject(SettingsShopSetupNavigationService);

  isMobileViewport = input<boolean>(false);

  @ViewChild(ShopStructureDiagramComponent) structureDiagram?: ShopStructureDiagramComponent;

  readonly colorPalette = COLOR_PALETTE;
  readonly detailPanelWidth = DETAIL_PANEL_WIDTH;
  readonly detailPanelOpen = signal(false);
  readonly detailPanelHeaderActions = computed<SidePanelHeaderAction[]>(() => [
    {
      icon: 'close',
      title: 'Close panel',
      action: () => this.onDetailPanelClose(),
    },
  ]);
  expandedWorkshopIds = signal<Set<string>>(new Set(this.shopStructure.workshops().map((w) => w.id)));

  editingState = signal<Map<string, { isEditing?: boolean; isNew?: boolean }>>(new Map());

  /** Tracks in-progress name edits by node ID -> current typed value */
  editingValues = signal<Map<string, string>>(new Map());

  /** Pending delete confirmation (null = modal hidden) */
  deleteConfirmation = signal<DeleteConfirmation | null>(null);

  /** Selected work area for the detail side panel */
  selectedWorkAreaId = signal<string | null>(null);
  detailPanelTab = signal<WorkAreaPanelTab | null>(null);

  constructor() {
    effect(() => {
      const request = this.shopSetupNav.pending();
      if (!request || request.section !== 'shop-structure') {
        return;
      }
      const consumed = this.shopSetupNav.consumeForSection('shop-structure');
      if (!consumed?.workAreaId) {
        return;
      }
      this.openWorkAreaDetail(consumed.workAreaId, consumed.panelTab ?? null);
    });
  }

  readonly selectedWorkArea = computed(() => {
    const id = this.selectedWorkAreaId();
    return id ? this.shopStructure.getWorkAreaById(id) : undefined;
  });

  /** ID of the work area whose color palette is currently open */
  colorPickerOpenFor = signal<string | null>(null);

  treeData = computed<WorkshopTreeNode[]>(() => {
    const workshops = this.shopStructure.workshops();
    const expanded = this.expandedWorkshopIds();
    const editing = this.editingState();
    const drafts = this.editingValues();

    return workshops.map((workshop) => ({
      workshop,
      draftName: drafts.get(workshop.id) ?? workshop.name,
      workAreaNodes: workshop.workAreas.map((workArea) => {
        const state = editing.get(workArea.id);
        return {
          workArea,
          draftName: drafts.get(workArea.id) ?? workArea.name,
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
      status: 'inactive',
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
    const workshopId = workshopNode.workshop.id;
    const newName = (this.editingValues().get(workshopId) ?? workshopNode.draftName).trim();
    if (!newName) {
      this.toastService.error('Workshop name cannot be empty');
      return;
    }
    this.shopStructure.updateWorkshop(workshopId, { name: newName });
    this.editingValues.update((m) => {
      const next = new Map(m);
      next.delete(workshopId);
      return next;
    });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workshopId);
      return next;
    });
    this.toastService.success(`Workshop "${newName}" saved`);
  }

  onCancelWorkshop(workshopNode: WorkshopTreeNode, event?: Event): void {
    event?.stopPropagation();
    const workshopId = workshopNode.workshop.id;
    if (workshopNode.isNew) {
      this.shopStructure.deleteWorkshop(workshopId);
    }
    this.editingValues.update((m) => {
      const next = new Map(m);
      next.delete(workshopId);
      return next;
    });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workshopId);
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

  onWorkshopActiveToggle(workshopId: string, event: Event): void {
    const checked = extractModusBooleanValue(event);
    this.shopStructure.updateWorkshop(workshopId, { status: checked ? 'active' : 'inactive' });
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

  onNameInputChange(id: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.editingValues.update((m) => new Map(m).set(id, value));
  }

  onEditWorkArea(workAreaNode: WorkAreaTreeNode): void {
    this.editingValues.update((m) => new Map(m).set(workAreaNode.workArea.id, workAreaNode.workArea.name));
    this.editingState.update((m) => new Map(m).set(workAreaNode.workArea.id, { isEditing: true }));
  }

  onSaveWorkArea(workAreaNode: WorkAreaTreeNode): void {
    const newName = (this.editingValues().get(workAreaNode.workArea.id) ?? workAreaNode.draftName).trim();
    if (!newName) {
      this.toastService.error('Work area name cannot be empty');
      return;
    }
    this.shopStructure.updateWorkArea(workAreaNode.workArea.id, { name: newName });
    this.editingValues.update((m) => {
      const next = new Map(m);
      next.delete(workAreaNode.workArea.id);
      return next;
    });
    this.editingState.update((m) => {
      const next = new Map(m);
      next.delete(workAreaNode.workArea.id);
      return next;
    });
    this.toastService.success(`Work area "${newName}" saved`);
  }

  onCancelWorkArea(workAreaNode: WorkAreaTreeNode): void {
    if (workAreaNode.isNew) {
      this.shopStructure.deleteWorkArea(workAreaNode.workArea.id);
    }
    this.editingValues.update((m) => {
      const next = new Map(m);
      next.delete(workAreaNode.workArea.id);
      return next;
    });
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
      const selectedId = this.selectedWorkAreaId();
      if (selectedId) {
        const selected = this.shopStructure.getWorkAreaById(selectedId);
        if (selected?.workshopId === pending.id) {
          this.closeDetailPanel();
        }
      }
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
      if (this.selectedWorkAreaId() === pending.id) {
        this.closeDetailPanel();
      }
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

  onSelectWorkArea(workArea: WorkArea, event: Event): void {
    event.stopPropagation();
    if (this.selectedWorkAreaId() === workArea.id) {
      this.closeDetailPanel();
      return;
    }
    this.openWorkAreaDetail(workArea.id);
  }

  openWorkAreaDetail(workAreaId: string, tab: WorkAreaPanelTab | null = null): void {
    const workArea = this.shopStructure.getWorkAreaById(workAreaId);
    if (!workArea) {
      return;
    }
    this.selectedWorkAreaId.set(workAreaId);
    this.detailPanelTab.set(tab);
    this.detailPanelOpen.set(true);
    this.expandedWorkshopIds.update((set) => new Set([...set, workArea.workshopId]));
  }

  isWorkAreaSelected(workAreaId: string): boolean {
    return this.selectedWorkAreaId() === workAreaId;
  }

  onDetailPanelClose(): void {
    this.closeDetailPanel();
  }

  private closeDetailPanel(): void {
    this.detailPanelOpen.set(false);
    this.selectedWorkAreaId.set(null);
    this.detailPanelTab.set(null);
  }

  openStructureDiagram(): void {
    this.structureDiagram?.open();
  }
}
