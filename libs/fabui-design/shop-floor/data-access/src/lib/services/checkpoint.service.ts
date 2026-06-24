import { Injectable, computed, signal } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyStatusType } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyCheckpointStatus, Checkpoint } from '../models/checkpoint.model';
import { SHOP_CHECKPOINTS, SHOP_STATUS_SEED } from '../mock-data/shop-floor.mock';

@Injectable({ providedIn: 'root' })
export class CheckpointService {
  readonly checkpoints = signal<Checkpoint[]>(SHOP_CHECKPOINTS);
  readonly statuses = signal<AssemblyCheckpointStatus[]>(SHOP_STATUS_SEED);
  readonly sortedCheckpoints = computed(() => [...this.checkpoints()].sort((a, b) => a.sortOrder - b.sortOrder));

  constructor(private readonly assemblyFacade: AssemblyFacade) {}

  getAssemblyStatus(assemblyId: string, checkpointId: string): AssemblyCheckpointStatus {
    return (
      this.statuses().find((status) => status.assemblyId === assemblyId && status.checkpointId === checkpointId) ?? {
        assemblyId,
        checkpointId,
        status: 'Queued',
      }
    );
  }

  markInProgress(assemblyId: string, checkpointId: string, workerId?: string): void {
    this.upsert({
      assemblyId,
      checkpointId,
      status: 'InProgress',
      startedAt: new Date().toISOString(),
      workerId,
    });
  }

  completeCheckpoint(assemblyId: string, checkpointId: string, workerId?: string): void {
    const now = new Date().toISOString();
    this.upsert({
      assemblyId,
      checkpointId,
      status: 'Complete',
      completedAt: now,
      workerId,
    });
    this.queueNextCheckpoint(assemblyId, checkpointId);
  }

  markHold(assemblyId: string, checkpointId: string): void {
    this.upsert({ assemblyId, checkpointId, status: 'Hold' });
  }

  private queueNextCheckpoint(assemblyId: string, currentCheckpointId: string): void {
    const checkpoints = this.sortedCheckpoints();
    const index = checkpoints.findIndex((entry) => entry.id === currentCheckpointId);
    const next = checkpoints[index + 1];
    if (!next) {
      this.assemblyFacade.updateAssemblyStatus(assemblyId, AssemblyStatusType.Fabricated);
      return;
    }
    const existing = this.getAssemblyStatus(assemblyId, next.id);
    if (existing.status === 'Queued') return;
    this.upsert({ assemblyId, checkpointId: next.id, status: 'Queued' });
  }

  private upsert(next: AssemblyCheckpointStatus): void {
    this.statuses.update((current) => {
      const index = current.findIndex((entry) => entry.assemblyId === next.assemblyId && entry.checkpointId === next.checkpointId);
      if (index === -1) return [...current, next];
      const clone = [...current];
      clone[index] = { ...clone[index], ...next };
      return clone;
    });
  }
}
