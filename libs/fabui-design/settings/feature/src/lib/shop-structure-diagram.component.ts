import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcCollapseComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
// Avoid barrel import — shared/feature index re-exports card which pulls DevExtreme into settings tests.
// eslint-disable-next-line @nx/enforce-module-boundaries
import { ModalComponent } from '../../../../shared/feature/src/lib/components/modal/modal.component';
import {
  DEPARTMENT_STATUS_COLORS,
  ShopStructureService,
  WorkPackageDepartmentStatus,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  CheckpointPoolService,
  DEPARTMENT_COLORS,
  DEPARTMENT_LABELS,
  Department,
  WorkflowService,
} from '@hcworkspace/fabui-design/shop-floor/data-access';

const SECTION_STORAGE_KEY = 'fabui-shop-overview-sections';
const POOL_PREVIEW_LIMIT = 6;

type OverviewSection = 'config' | 'runtime' | 'explorer';

interface SectionState {
  config: boolean;
  runtime: boolean;
  explorer: boolean;
}

interface RuntimeStep {
  icon: string;
  label: string;
  detail: string;
}

function loadSectionState(): SectionState {
  try {
    const raw = localStorage.getItem(SECTION_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as SectionState;
    }
  } catch {
    // Ignore invalid persisted state.
  }
  return { config: true, runtime: true, explorer: true };
}

function saveSectionState(state: SectionState): void {
  localStorage.setItem(SECTION_STORAGE_KEY, JSON.stringify(state));
}

@Component({
  selector: 'fabui-shop-structure-diagram',
  standalone: true,
  imports: [CommonModule, ModusWcCollapseComponent, ModusWcIconComponent, ModalComponent],
  templateUrl: './shop-structure-diagram.component.html',
  styleUrl: './shop-structure-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopStructureDiagramComponent {
  protected readonly shopStructure = inject(ShopStructureService);
  private readonly workflowService = inject(WorkflowService);
  private readonly checkpointPoolService = inject(CheckpointPoolService);

  readonly visible = signal(false);
  readonly selectedWorkshopId = signal<string | null>(null);
  readonly selectedWorkAreaId = signal<string | null>(null);

  private readonly initialSectionState = loadSectionState();
  readonly configExpanded = signal(this.initialSectionState.config);
  readonly runtimeExpanded = signal(this.initialSectionState.runtime);
  readonly explorerExpanded = signal(this.initialSectionState.explorer);

  readonly workshops = computed(() => this.shopStructure.workshops());

  readonly poolCheckpoints = computed(() =>
    this.checkpointPoolService.enabledCheckpoints().slice(0, POOL_PREVIEW_LIMIT)
  );

  readonly poolCheckpointOverflow = computed(() =>
    Math.max(0, this.checkpointPoolService.enabledCheckpoints().length - POOL_PREVIEW_LIMIT)
  );

  readonly exampleDepartmentStatus: WorkPackageDepartmentStatus = {
    fabrication: 'In Progress',
    shipping: 'Not Started',
    field: 'Not Started',
  };

  readonly rollupTracks: Array<{ key: keyof WorkPackageDepartmentStatus; label: string }> = [
    { key: 'fabrication', label: 'Fab' },
    { key: 'shipping', label: 'Ship' },
    { key: 'field', label: 'Field' },
  ];

  readonly runtimeSteps: RuntimeStep[] = [
    { icon: 'send', label: 'Release work package', detail: 'Ready for shop' },
    { icon: 'route', label: 'Routing rules match', detail: 'Material or tag' },
    { icon: 'location_on', label: 'Assigned to work area', detail: 'e.g. Copper Area' },
    { icon: 'timeline', label: 'Assembly progresses', detail: 'Queued → In Progress → Complete' },
    { icon: 'analytics', label: 'Status rolls up', detail: 'Fab · Ship · Field' },
  ];

  readonly selectedWorkshop = computed(() => {
    const id = this.selectedWorkshopId();
    if (!id) return null;
    return this.workshops().find((workshop) => workshop.id === id) ?? null;
  });

  readonly visibleWorkAreas = computed(() => {
    const workshop = this.selectedWorkshop();
    if (!workshop) {
      return this.shopStructure.allWorkAreas();
    }
    return workshop.workAreas;
  });

  readonly selectedWorkArea = computed(() => {
    const id = this.selectedWorkAreaId();
    if (!id) return null;
    return this.shopStructure.getWorkAreaById(id) ?? null;
  });

  readonly workflowCheckpoints = computed(() => {
    const workArea = this.selectedWorkArea();
    if (!workArea) return [];
    const workflow =
      (workArea.workflowId ? this.workflowService.getWorkflowById(workArea.workflowId) : undefined) ??
      this.workflowService.getWorkflowForWorkArea(workArea.id);
    if (!workflow) return [];
    return this.workflowService.getOrderedCheckpointsForWorkflow(workflow.id).map((entry) => entry.checkpoint);
  });

  readonly routingRules = computed(() => {
    const workArea = this.selectedWorkArea();
    if (!workArea) return [];
    const areaRules = workArea.routingRules ?? [];
    const globalRules = this.shopStructure.routingRules().filter((rule) => rule.targetWorkAreaSlug === workArea.slug);
    const seen = new Set(areaRules.map((r) => `${r.conditionType}:${r.conditionValue}:${r.targetWorkAreaSlug}`));
    return [
      ...areaRules,
      ...globalRules.filter((r) => !seen.has(`${r.conditionType}:${r.conditionValue}:${r.targetWorkAreaSlug}`)),
    ];
  });

  open(): void {
    const workshops = this.workshops();
    this.selectedWorkshopId.set(workshops[0]?.id ?? null);
    this.selectedWorkAreaId.set(workshops[0]?.workAreas[0]?.id ?? null);
    this.visible.set(true);
  }

  close(): void {
    this.visible.set(false);
  }

  selectWorkshop(workshopId: string): void {
    this.selectedWorkshopId.set(workshopId);
    const workshop = this.shopStructure.getWorkshopById(workshopId);
    const firstArea = workshop?.workAreas[0];
    this.selectedWorkAreaId.set(firstArea?.id ?? null);
  }

  selectWorkArea(workAreaId: string): void {
    this.selectedWorkAreaId.set(workAreaId);
    const workArea = this.shopStructure.getWorkAreaById(workAreaId);
    if (workArea) {
      this.selectedWorkshopId.set(workArea.workshopId);
    }
  }

  onSectionExpandedChange(section: OverviewSection, event: CustomEvent<{ expanded: boolean }>): void {
    const expanded = event.detail?.expanded ?? (event as unknown as { detail: boolean }).detail;
    if (section === 'config') {
      this.configExpanded.set(expanded);
    } else if (section === 'runtime') {
      this.runtimeExpanded.set(expanded);
    } else {
      this.explorerExpanded.set(expanded);
    }
    saveSectionState({
      config: this.configExpanded(),
      runtime: this.runtimeExpanded(),
      explorer: this.explorerExpanded(),
    });
  }

  departmentLabel(department: Department): string {
    return DEPARTMENT_LABELS[department];
  }

  departmentColor(department: Department): string {
    return DEPARTMENT_COLORS[department];
  }

  rollupChipStyle(track: keyof WorkPackageDepartmentStatus): { backgroundColor: string; color: string } {
    const value = this.exampleDepartmentStatus[track];
    const colors = DEPARTMENT_STATUS_COLORS[value];
    return { backgroundColor: colors.bg, color: colors.text };
  }
}
