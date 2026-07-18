import { Injectable, inject, Injector } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyStatusType } from '@hcworkspace/fabui-design/shared/data-access';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { AssemblyCheckpointStatus, Checkpoint } from '../models/checkpoint.model';
import { SHOP_STATUS_SEED } from '../mock-data/shop-floor.mock';
import { CheckpointPoolService } from './checkpoint-pool.service';
import { StatusRollupService } from './status-rollup.service';
import { WorkflowService } from './workflow.service';
import { signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CheckpointService {
  private readonly pool = inject(CheckpointPoolService);
  private readonly workflowService = inject(WorkflowService);
  private readonly shopStructure = inject(ShopStructureService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly injector = inject(Injector);

  readonly checkpoints = this.pool.checkpoints;
  readonly enabledCheckpoints = this.pool.enabledCheckpoints;
  readonly sortedCheckpoints = this.pool.sortedCheckpoints;
  readonly statuses = signal<AssemblyCheckpointStatus[]>(SHOP_STATUS_SEED);

  getAssemblyStatus(assemblyId: string, checkpointId: string): AssemblyCheckpointStatus {
    return (
      this.statuses().find((status) => status.assemblyId === assemblyId && status.checkpointId === checkpointId) ?? {
        assemblyId,
        checkpointId,
        status: 'Queued',
      }
    );
  }

  getCurrentCheckpointForAssembly(assemblyId: string, workAreaId: string): string | null {
    const workflow = this.workflowService.getWorkflowForWorkArea(workAreaId);
    if (!workflow) return null;
    const ordered = this.workflowService.getOrderedCheckpointsForWorkflow(workflow.id);
    for (const entry of ordered) {
      const status = this.getAssemblyStatus(assemblyId, entry.checkpointId);
      if (status.status !== 'Complete') {
        return entry.checkpointId;
      }
    }
    return ordered[ordered.length - 1]?.checkpointId ?? null;
  }

  getCheckpointListForWorkArea(workAreaSlug: string): Checkpoint[] {
    const workArea = this.shopStructure.getWorkAreaBySlug(workAreaSlug);
    if (!workArea?.workflowId) {
      return this.enabledCheckpoints();
    }
    const workflow = this.workflowService.getWorkflowById(workArea.workflowId);
    if (!workflow) return this.enabledCheckpoints();
    return this.workflowService.getOrderedCheckpointsForWorkflow(workflow.id).map((entry) => entry.checkpoint);
  }

  private refreshRollup(workPackageId: string): void {
    this.injector.get(StatusRollupService).refreshWorkPackageStatus(workPackageId);
  }

  markInProgress(assemblyId: string, checkpointId: string, workerId?: string, workPackageId?: string): void {
    this.upsert({
      assemblyId,
      checkpointId,
      status: 'InProgress',
      startedAt: new Date().toISOString(),
      workerId,
    });
    if (workPackageId) {
      this.refreshRollup(workPackageId);
    }
  }

  completeCheckpoint(
    assemblyId: string,
    checkpointId: string,
    workerId?: string,
    workAreaId?: string,
    workPackageId?: string
  ): void {
    const now = new Date().toISOString();
    this.upsert({
      assemblyId,
      checkpointId,
      status: 'Complete',
      completedAt: now,
      workerId,
    });
    this.queueNextCheckpoint(assemblyId, checkpointId, workAreaId);
    if (workPackageId) {
      this.refreshRollup(workPackageId);
    }
  }

  markHold(assemblyId: string, checkpointId: string, workPackageId?: string): void {
    this.upsert({ assemblyId, checkpointId, status: 'Hold' });
    if (workPackageId) {
      this.refreshRollup(workPackageId);
    }
  }

  private queueNextCheckpoint(assemblyId: string, currentCheckpointId: string, workAreaId?: string): void {
    let nextId: string | null = null;
    if (workAreaId) {
      const workflow = this.workflowService.getWorkflowForWorkArea(workAreaId);
      if (workflow) {
        nextId = this.workflowService.getNextCheckpointId(workflow.id, currentCheckpointId);
      }
    }
    if (!nextId) {
      const checkpoints = this.sortedCheckpoints();
      const index = checkpoints.findIndex((entry) => entry.id === currentCheckpointId);
      nextId = checkpoints[index + 1]?.id ?? null;
    }
    if (!nextId) {
      this.assemblyFacade.updateAssemblyStatus(assemblyId, AssemblyStatusType.Fabricated);
      return;
    }
    const existing = this.getAssemblyStatus(assemblyId, nextId);
    if (existing.status === 'Queued') return;
    this.upsert({ assemblyId, checkpointId: nextId, status: 'Queued' });
  }

  private upsert(next: AssemblyCheckpointStatus): void {
    this.statuses.update((current) => {
      const index = current.findIndex(
        (entry) => entry.assemblyId === next.assemblyId && entry.checkpointId === next.checkpointId
      );
      if (index === -1) return [...current, next];
      const clone = [...current];
      clone[index] = { ...clone[index], ...next };
      return clone;
    });
  }
}
