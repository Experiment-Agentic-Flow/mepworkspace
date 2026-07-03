import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  ModusWcBadgeComponent,
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcSelectComponent,
  ModusWcSwitchComponent,
  ModusWcTabsComponent,
  ModusWcTextInputComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  RoutingConditionType,
  RoutingRule,
  ShopStructureService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  CheckpointPoolService,
  DEPARTMENT_LABELS,
  WorkflowService,
} from '@hcworkspace/fabui-design/shop-floor/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import {
  SettingsShopSetupNavigationService,
  WorkAreaPanelTab,
} from './settings-shop-setup-navigation.service';

const ROUTING_CONDITION_OPTIONS = [
  { label: 'Material equals', value: 'material' },
  { label: 'Tag contains', value: 'tag' },
];

@Component({
  selector: 'fabui-work-area-detail-panel',
  standalone: true,
  imports: [
    CommonModule,
    CdkDrag,
    CdkDropList,
    CdkDragHandle,
    ModusWcBadgeComponent,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcSelectComponent,
    ModusWcSwitchComponent,
    ModusWcTabsComponent,
    ModusWcTextInputComponent,
    ModusWcTooltipComponent,
  ],
  templateUrl: './work-area-detail-panel.component.html',
  styleUrl: './work-area-detail-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkAreaDetailPanelComponent {
  private readonly shopStructure = inject(ShopStructureService);
  private readonly workflowService = inject(WorkflowService);
  private readonly pool = inject(CheckpointPoolService);
  private readonly shopSetupNav = inject(SettingsShopSetupNavigationService);

  workAreaId = input.required<string>();
  initialTab = input<WorkAreaPanelTab | null>(null);

  readonly routingConditionOptions = ROUTING_CONDITION_OPTIONS;
  readonly departmentLabels = DEPARTMENT_LABELS;

  editingRuleId = signal<string | null>(null);
  activeTab = signal<'workflow' | 'routing'>('workflow');

  readonly panelTabs = computed(() => {
    const ruleCount = this.routingRules().length;
    return [
      { id: 'workflow', label: 'Workflow' },
      { id: 'routing', label: ruleCount > 0 ? `Routing (${ruleCount})` : 'Routing' },
    ];
  });

  readonly activeTabIndex = computed(() => (this.activeTab() === 'routing' ? 1 : 0));

  readonly canOpenWorkflowsSettings = computed(() => this.shopSetupNav.canNavigateTo('workflows'));
  readonly canOpenRoutingRulesSettings = computed(() => this.shopSetupNav.canNavigateTo('routing-rules'));

  constructor() {
    effect(() => {
      this.workAreaId();
      const tab = this.initialTab();
      this.activeTab.set(tab ?? 'workflow');
      this.editingRuleId.set(null);
    });
  }

  onTabChange(event: CustomEvent<{ previousTab: number; newTab: number }> | number): void {
    const index = typeof event === 'number' ? event : event.detail.newTab;
    this.activeTab.set(index === 1 ? 'routing' : 'workflow');
  }

  readonly workArea = computed(() => this.shopStructure.getWorkAreaById(this.workAreaId()));

  readonly workshopName = computed(() => {
    const area = this.workArea();
    if (!area) return '';
    return this.shopStructure.getWorkshopById(area.workshopId)?.name ?? 'Workshop';
  });

  readonly workflow = computed(() => {
    const area = this.workArea();
    if (!area) return null;
    if (area.workflowId) {
      const byRef = this.workflowService.getWorkflowById(area.workflowId);
      if (byRef) return byRef;
    }
    return this.workflowService.getWorkflowForWorkArea(area.id);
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

  readonly routingRules = computed(() => this.workArea()?.routingRules ?? []);

  /** Rule IDs whose condition matches multiple work areas (advisory warning). */
  readonly conflictingRuleIds = computed(() => {
    const keyToSlugs = new Map<string, Set<string>>();
    for (const area of this.shopStructure.allWorkAreas()) {
      for (const rule of area.routingRules ?? []) {
        if (!rule.enabled) continue;
        const key = `${rule.conditionType}:${rule.conditionValue.trim().toLowerCase()}`;
        if (!keyToSlugs.has(key)) keyToSlugs.set(key, new Set());
        keyToSlugs.get(key)!.add(area.slug);
      }
    }

    const conflicts = new Set<string>();
    for (const area of this.shopStructure.allWorkAreas()) {
      for (const rule of area.routingRules ?? []) {
        if (!rule.enabled) continue;
        const key = `${rule.conditionType}:${rule.conditionValue.trim().toLowerCase()}`;
        const slugs = keyToSlugs.get(key);
        if (slugs && slugs.size > 1) {
          conflicts.add(rule.id);
        }
      }
    }
    return conflicts;
  });

  isRuleConflicting(ruleId: string): boolean {
    return this.conflictingRuleIds().has(ruleId);
  }

  ensureWorkflow(): void {
    const area = this.workArea();
    if (!area) return;

    const existing =
      (area.workflowId ? this.workflowService.getWorkflowById(area.workflowId) : undefined) ??
      this.workflowService.getWorkflowForWorkArea(area.id);

    if (!existing) {
      const wf = this.workflowService.ensureWorkflowForWorkArea(area.id, `${area.name} Workflow`);
      this.shopStructure.updateWorkArea(area.id, { workflowId: wf.id });
    } else if (!area.workflowId) {
      this.shopStructure.updateWorkArea(area.id, { workflowId: existing.id });
    }
  }

  addCheckpointToWorkflow(checkpointId: string): void {
    const area = this.workArea();
    if (!area) return;
    this.ensureWorkflow();
    const enabledIds = this.workflowSteps().map((step) => step.checkpointId);
    const disabledIds = this.disabledWorkflowSteps().map((step) => step.checkpointId);
    this.workflowService.setWorkflowCheckpoints(area.id, [...enabledIds, checkpointId, ...disabledIds]);
    const wf = this.workflow();
    if (wf) {
      this.shopStructure.updateWorkArea(area.id, { workflowId: wf.id });
    }
  }

  removeCheckpointFromWorkflow(checkpointId: string): void {
    const area = this.workArea();
    if (!area) return;
    const wf = this.workflow();
    if (!wf) return;
    const current = this.workflowService
      .getOrderedCheckpointsForWorkflow(wf.id, { includeDisabled: true })
      .map((step) => step.checkpointId)
      .filter((id) => id !== checkpointId);
    this.workflowService.setWorkflowCheckpoints(area.id, current);
  }

  onWorkflowDrop(event: CdkDragDrop<string[]>): void {
    const area = this.workArea();
    if (!area) return;
    const enabledIds = this.workflowSteps().map((step) => step.checkpointId);
    moveItemInArray(enabledIds, event.previousIndex, event.currentIndex);
    const disabledIds = this.disabledWorkflowSteps().map((step) => step.checkpointId);
    this.workflowService.setWorkflowCheckpoints(area.id, [...enabledIds, ...disabledIds]);
  }

  removeDisabledFromWorkflow(): void {
    const area = this.workArea();
    if (!area) return;
    this.workflowService.removeDisabledCheckpointsFromWorkflow(area.id);
  }

  enableCheckpointInPool(checkpointId: string): void {
    this.pool.setEnabled(checkpointId, true);
  }

  onAddRoutingRule(): void {
    const area = this.workArea();
    if (!area) return;
    const rule: RoutingRule = {
      id: this.shopStructure.generateRuleId(),
      conditionType: 'material',
      conditionValue: '',
      targetWorkAreaSlug: area.slug,
      enabled: true,
      sortOrder: (area.routingRules?.length ?? 0) + 1,
    };
    this.shopStructure.addWorkAreaRoutingRule(area.id, rule);
    this.editingRuleId.set(rule.id);
    this.activeTab.set('routing');
  }

  onToggleRoutingRule(rule: RoutingRule): void {
    const area = this.workArea();
    if (!area) return;
    this.shopStructure.updateWorkAreaRoutingRule(area.id, rule.id, { enabled: !rule.enabled });
  }

  onRuleConditionTypeChange(ruleId: string, event: Event): void {
    const area = this.workArea();
    const value = (event as CustomEvent).detail as string;
    if (!area || !value) return;
    this.shopStructure.updateWorkAreaRoutingRule(area.id, ruleId, {
      conditionType: value as RoutingConditionType,
    });
  }

  onRuleConditionValueChange(ruleId: string, event: CustomEvent<string> | Event): void {
    const area = this.workArea();
    if (!area) return;
    this.shopStructure.updateWorkAreaRoutingRule(area.id, ruleId, {
      conditionValue: extractModusValue(event),
    });
  }

  onDeleteRoutingRule(ruleId: string): void {
    const area = this.workArea();
    if (!area) return;
    this.shopStructure.deleteWorkAreaRoutingRule(area.id, ruleId);
    if (this.editingRuleId() === ruleId) {
      this.editingRuleId.set(null);
    }
  }

  onEditRoutingRule(ruleId: string): void {
    this.editingRuleId.update((current) => (current === ruleId ? null : ruleId));
  }

  isEditingRule(ruleId: string): boolean {
    return this.editingRuleId() === ruleId;
  }

  openWorkflowsSettings(): void {
    this.shopSetupNav.navigate({
      section: 'workflows',
      workAreaId: this.workAreaId(),
      scrollToCheckpointPool: true,
    });
  }

  openGlobalRoutingRules(): void {
    this.shopSetupNav.navigate({ section: 'routing-rules' });
  }
}
