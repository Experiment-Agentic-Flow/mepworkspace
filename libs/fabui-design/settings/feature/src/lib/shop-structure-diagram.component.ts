import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkflowService } from '@hcworkspace/fabui-design/shop-floor/data-access';

@Component({
  selector: 'fabui-shop-structure-diagram',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent, ModalComponent],
  templateUrl: './shop-structure-diagram.component.html',
  styleUrl: './shop-structure-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopStructureDiagramComponent {
  protected readonly shopStructure = inject(ShopStructureService);
  private readonly workflowService = inject(WorkflowService);

  readonly visible = signal(false);
  readonly selectedWorkshopId = signal<string | null>(null);
  readonly selectedWorkAreaId = signal<string | null>(null);

  readonly workshops = computed(() => this.shopStructure.workshops());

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
    return [...areaRules, ...globalRules.filter((rule) => !areaRules.some((areaRule) => areaRule.id === rule.id))];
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
}
