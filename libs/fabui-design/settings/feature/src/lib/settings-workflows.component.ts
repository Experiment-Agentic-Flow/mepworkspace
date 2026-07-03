import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcSelectComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  CheckpointPoolService,
  DEPARTMENT_LABELS,
  WorkflowService,
} from '@hcworkspace/fabui-design/shop-floor/data-access';
import { SettingsCheckpointPoolComponent } from './settings-checkpoint-pool.component';
import { extractModusValue, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import {
  SettingsShopSetupNavigationService,
  WorkAreaPanelTab,
} from './settings-shop-setup-navigation.service';

@Component({
  selector: 'fabui-settings-workflows',
  standalone: true,
  imports: [
    CommonModule,
    CdkDrag,
    CdkDropList,
    CdkDragHandle,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcSelectComponent,
    SettingsCheckpointPoolComponent,
  ],
  templateUrl: './settings-workflows.component.html',
  styleUrl: './settings-workflows.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsWorkflowsComponent {
  private readonly shopStructure = inject(ShopStructureService);
  private readonly workflowService = inject(WorkflowService);
  private readonly pool = inject(CheckpointPoolService);
  private readonly featureVisibility = inject(FeatureVisibilityService);
  private readonly shopSetupNav = inject(SettingsShopSetupNavigationService);

  readonly showCheckpointPool = computed(
    () => this.featureVisibility.isVisible('settingsWorkflows')() && this.featureVisibility.isVisible('settingsCheckpointPool')()
  );
  readonly showWorkflowBuilder = computed(
    () => this.featureVisibility.isVisible('settingsWorkflows')() && this.featureVisibility.isVisible('settingsWorkflowBuilder')()
  );
  readonly showAnyWorkflowContent = computed(() => this.showCheckpointPool() || this.showWorkflowBuilder());
  readonly canOpenShopStructure = computed(() => this.shopSetupNav.canNavigateTo('shop-structure'));
  readonly departmentLabels = DEPARTMENT_LABELS;

  selectedWorkAreaId = signal<string>('');

  readonly workAreaSelectOptions = computed(() => [
    { value: '', label: 'Select a work area…' },
    ...this.shopStructure.allWorkAreas().map((wa) => ({
      value: wa.id,
      label: `${this.shopStructure.getWorkshopById(wa.workshopId)?.name ?? 'Workshop'} — ${wa.name}`,
    })),
  ]);

  readonly selectedWorkArea = computed(() => {
    const id = this.selectedWorkAreaId();
    return id ? this.shopStructure.getWorkAreaById(id) : undefined;
  });

  readonly selectedWorkshopName = computed(() => {
    const workArea = this.selectedWorkArea();
    if (!workArea) return '';
    return this.shopStructure.getWorkshopById(workArea.workshopId)?.name ?? 'Workshop';
  });

  readonly workflow = computed(() => {
    const workArea = this.selectedWorkArea();
    if (!workArea) return null;
    if (workArea.workflowId) {
      const byRef = this.workflowService.getWorkflowById(workArea.workflowId);
      if (byRef) return byRef;
    }
    return this.workflowService.getWorkflowForWorkArea(workArea.id);
  });

  readonly workflowSteps = computed(() => {
    const wf = this.workflow();
    if (!wf) return [];
    return this.workflowService.getOrderedCheckpointsForWorkflow(wf.id);
  });

  readonly disabledWorkflowSteps = computed(() => {
    const wf = this.workflow();
    if (!wf) return [];
    return this.workflowService.getDisabledCheckpointsInWorkflow(wf.id);
  });

  readonly availablePoolCheckpoints = computed(() =>
    this.pool.enabledCheckpoints().filter(
      (cp) => !this.workflowSteps().some((step) => step.checkpointId === cp.id)
    )
  );

  constructor() {
    effect(() => {
      const request = this.shopSetupNav.pending();
      if (!request || request.section !== 'workflows') {
        return;
      }
      const consumed = this.shopSetupNav.consumeForSection('workflows');
      if (!consumed) {
        return;
      }
      if (consumed.workAreaId) {
        this.selectWorkArea(consumed.workAreaId);
      }
      if (consumed.scrollToCheckpointPool) {
        queueMicrotask(() => this.scrollToCheckpointPool());
      }
    });

    effect(() => {
      const options = this.workAreaSelectOptions().filter((option) => option.value);
      if (this.selectedWorkAreaId() || options.length === 0) return;
      this.selectWorkArea(options[0].value);
    });
  }

  onWorkAreaChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.selectWorkArea(value);
  }

  private selectWorkArea(workAreaId: string): void {
    this.selectedWorkAreaId.set(workAreaId);
    if (!workAreaId) return;

    const workArea = this.shopStructure.getWorkAreaById(workAreaId);
    if (!workArea) return;

    const existing =
      (workArea.workflowId ? this.workflowService.getWorkflowById(workArea.workflowId) : undefined) ??
      this.workflowService.getWorkflowForWorkArea(workArea.id);

    if (!existing) {
      const wf = this.workflowService.ensureWorkflowForWorkArea(workArea.id, `${workArea.name} Workflow`);
      this.shopStructure.updateWorkArea(workArea.id, { workflowId: wf.id });
    } else if (!workArea.workflowId) {
      this.shopStructure.updateWorkArea(workArea.id, { workflowId: existing.id });
    }
  }

  addCheckpointToWorkflow(checkpointId: string): void {
    const workArea = this.selectedWorkArea();
    if (!workArea) return;
    const enabledIds = this.workflowSteps().map((step) => step.checkpointId);
    const disabledIds = this.disabledWorkflowSteps().map((step) => step.checkpointId);
    this.workflowService.setWorkflowCheckpoints(workArea.id, [...enabledIds, checkpointId, ...disabledIds]);
    this.shopStructure.updateWorkArea(workArea.id, { workflowId: this.workflow()?.id });
  }

  removeCheckpointFromWorkflow(checkpointId: string): void {
    const workArea = this.selectedWorkArea();
    if (!workArea) return;
    const wf = this.workflow();
    if (!wf) return;
    const current = this.workflowService
      .getOrderedCheckpointsForWorkflow(wf.id, { includeDisabled: true })
      .map((step) => step.checkpointId)
      .filter((id) => id !== checkpointId);
    this.workflowService.setWorkflowCheckpoints(workArea.id, current);
  }

  onWorkflowDrop(event: CdkDragDrop<string[]>): void {
    const workArea = this.selectedWorkArea();
    if (!workArea) return;
    const enabledIds = this.workflowSteps().map((step) => step.checkpointId);
    moveItemInArray(enabledIds, event.previousIndex, event.currentIndex);
    const disabledIds = this.disabledWorkflowSteps().map((step) => step.checkpointId);
    this.workflowService.setWorkflowCheckpoints(workArea.id, [...enabledIds, ...disabledIds]);
  }

  removeDisabledFromWorkflow(): void {
    const workArea = this.selectedWorkArea();
    if (!workArea) return;
    this.workflowService.removeDisabledCheckpointsFromWorkflow(workArea.id);
  }

  enableCheckpointInPool(checkpointId: string): void {
    this.pool.setEnabled(checkpointId, true);
  }

  openInShopStructure(panelTab: WorkAreaPanelTab = 'workflow'): void {
    const workAreaId = this.selectedWorkAreaId();
    if (!workAreaId) {
      return;
    }
    this.shopSetupNav.navigate({
      section: 'shop-structure',
      workAreaId,
      panelTab,
    });
  }

  openShopStructureOverview(): void {
    const workAreaId = this.selectedWorkAreaId();
    this.shopSetupNav.navigate({
      section: 'shop-structure',
      workAreaId: workAreaId || undefined,
      panelTab: workAreaId ? 'workflow' : undefined,
    });
  }

  private scrollToCheckpointPool(): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.getElementById('checkpoint-pool-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
