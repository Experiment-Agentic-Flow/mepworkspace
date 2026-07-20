import { Injectable, inject, signal } from '@angular/core';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { Workflow, WorkflowCheckpoint } from '../models/workflow.model';
import { DEFAULT_WORKFLOWS } from '../mock-data/shop-floor.mock';
import { CheckpointPoolService } from './checkpoint-pool.service';

const STORAGE_KEY = 'fabui-shop-workflows';

@Injectable({ providedIn: 'root' })
export class WorkflowService {
  private readonly pool = inject(CheckpointPoolService);
  private readonly workflowsSignal = signal<Workflow[]>(loadWorkflows());

  readonly workflows = this.workflowsSignal.asReadonly();
  readonly enabledCheckpoints = this.pool.enabledCheckpoints;

  getWorkflowById(id: string): Workflow | undefined {
    return this.workflowsSignal().find((wf) => wf.id === id);
  }

  getWorkflowForWorkArea(workAreaId: string): Workflow | undefined {
    return this.workflowsSignal().find((wf) => wf.workAreaId === workAreaId);
  }

  getWorkflowForWorkAreaSlug(workAreaSlug: string, workAreaId?: string): Workflow | undefined {
    if (workAreaId) {
      const byId = this.getWorkflowForWorkArea(workAreaId);
      if (byId) return byId;
    }
    return this.workflowsSignal().find((wf) => {
      const area = wf.workAreaId;
      return area.endsWith(workAreaSlug) || area.includes(workAreaSlug);
    });
  }

  getOrderedCheckpointsForWorkflow(workflowId: string, options?: { includeDisabled?: boolean }) {
    const workflow = this.getWorkflowById(workflowId);
    if (!workflow) return [];
    const pool = this.pool.checkpoints();
    const ordered = [...workflow.checkpoints]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((entry) => {
        const checkpoint = pool.find((cp) => cp.id === entry.checkpointId);
        return checkpoint ? { ...entry, checkpoint } : null;
      })
      .filter(
        (entry): entry is WorkflowCheckpoint & { checkpoint: NonNullable<typeof entry>['checkpoint'] } => !!entry
      );

    if (options?.includeDisabled) {
      return ordered;
    }
    return ordered.filter((entry) => entry.checkpoint.isEnabled);
  }

  getDisabledCheckpointsInWorkflow(workflowId: string) {
    return this.getOrderedCheckpointsForWorkflow(workflowId, { includeDisabled: true }).filter(
      (entry) => !entry.checkpoint.isEnabled
    );
  }

  removeDisabledCheckpointsFromWorkflow(workAreaId: string): void {
    const workflow = this.getWorkflowForWorkArea(workAreaId);
    if (!workflow) return;
    const enabledIds = this.getOrderedCheckpointsForWorkflow(workflow.id).map((entry) => entry.checkpointId);
    this.setWorkflowCheckpoints(workAreaId, enabledIds);
  }

  getCheckpointOptionsForWorkArea(workAreaId: string): { value: string; label: string }[] {
    const workflow = this.getWorkflowForWorkArea(workAreaId);
    if (!workflow) return [];
    return this.getOrderedCheckpointsForWorkflow(workflow.id).map((entry) => ({
      value: entry.checkpoint.id,
      label: entry.checkpoint.name,
    }));
  }

  setWorkflowCheckpoints(workAreaId: string, checkpointIds: string[]): void {
    const workflow = this.getWorkflowForWorkArea(workAreaId);
    if (!workflow) return;
    const checkpoints: WorkflowCheckpoint[] = checkpointIds.map((checkpointId, index) => ({
      checkpointId,
      sortOrder: index + 1,
      isRequired: true,
    }));
    this.workflowsSignal.update((workflows) => {
      const next = workflows.map((wf) => (wf.workAreaId === workAreaId ? { ...wf, checkpoints } : wf));
      persistWorkflows(next);
      return next;
    });
  }

  reorderWorkflowCheckpoints(workAreaId: string, fromIndex: number, toIndex: number): void {
    this.workflowsSignal.update((workflows) => {
      const next = workflows.map((wf) => {
        if (wf.workAreaId !== workAreaId) return wf;
        const reordered = [...wf.checkpoints];
        moveItemInArray(reordered, fromIndex, toIndex);
        return {
          ...wf,
          checkpoints: reordered.map((entry, index) => ({ ...entry, sortOrder: index + 1 })),
        };
      });
      persistWorkflows(next);
      return next;
    });
  }

  getNextCheckpointId(workflowId: string, currentCheckpointId: string): string | null {
    const ordered = this.getOrderedCheckpointsForWorkflow(workflowId);
    const index = ordered.findIndex((entry) => entry.checkpointId === currentCheckpointId);
    return ordered[index + 1]?.checkpointId ?? null;
  }

  generateWorkflowId(): string {
    return `wf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  ensureWorkflowForWorkArea(workAreaId: string, name: string): Workflow {
    const existing = this.getWorkflowForWorkArea(workAreaId);
    if (existing) return existing;
    const workflow: Workflow = {
      id: this.generateWorkflowId(),
      name,
      workAreaId,
      checkpoints: [],
    };
    this.workflowsSignal.update((workflows) => {
      const next = [...workflows, workflow];
      persistWorkflows(next);
      return next;
    });
    return workflow;
  }
}

function loadWorkflows(): Workflow[] {
  const seed = structuredClone(DEFAULT_WORKFLOWS);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const stored = JSON.parse(raw) as Workflow[];
    if (!Array.isArray(stored) || stored.length === 0) return seed;

    const storedIds = new Set(stored.map((wf) => wf.id));
    const merged = [...stored];
    for (const workflow of seed) {
      if (!storedIds.has(workflow.id)) {
        merged.push(workflow);
      }
    }
    return merged;
  } catch {
    return seed;
  }
}

function persistWorkflows(workflows: Workflow[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workflows));
  } catch {
    // Ignore quota / private-mode errors.
  }
}
