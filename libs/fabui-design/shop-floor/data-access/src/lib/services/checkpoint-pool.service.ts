import { Injectable, computed, signal } from '@angular/core';
import { Checkpoint, Department } from '../models/checkpoint.model';
import { SHOP_CHECKPOINTS } from '../mock-data/shop-floor.mock';

const STORAGE_KEY = 'fabui-shop-checkpoint-pool';
const STORAGE_VERSION_KEY = 'fabui-shop-checkpoint-pool-version';
const CHECKPOINT_POOL_DEFAULTS_VERSION = 2;

@Injectable({ providedIn: 'root' })
export class CheckpointPoolService {
  private readonly checkpointsSignal = signal<Checkpoint[]>(loadCheckpointPool());

  readonly checkpoints = this.checkpointsSignal.asReadonly();
  readonly enabledCheckpoints = computed(() =>
    [...this.checkpointsSignal()].filter((cp) => cp.isEnabled).sort((a, b) => a.sortOrder - b.sortOrder)
  );

  readonly sortedCheckpoints = computed(() => [...this.checkpointsSignal()].sort((a, b) => a.sortOrder - b.sortOrder));

  getById(id: string): Checkpoint | undefined {
    return this.checkpointsSignal().find((cp) => cp.id === id);
  }

  setEnabled(id: string, isEnabled: boolean): void {
    this.checkpointsSignal.update((checkpoints) => {
      const next = checkpoints.map((cp) => (cp.id === id ? { ...cp, isEnabled } : cp));
      persistCheckpointPool(next);
      return next;
    });
  }

  updateCheckpoint(
    id: string,
    changes: Partial<Pick<Checkpoint, 'name' | 'department' | 'description' | 'icon'>>
  ): void {
    this.checkpointsSignal.update((checkpoints) => {
      const next = checkpoints.map((cp) => (cp.id === id ? { ...cp, ...changes } : cp));
      persistCheckpointPool(next);
      return next;
    });
  }

  addCheckpoint(name: string, department: Department): Checkpoint {
    const next: Checkpoint = {
      id: `cp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      department,
      sortOrder: this.checkpointsSignal().length + 1,
      isDefault: false,
      isEnabled: true,
    };
    this.checkpointsSignal.update((checkpoints) => {
      const updated = [...checkpoints, next];
      persistCheckpointPool(updated);
      return updated;
    });
    return next;
  }

  reorderCheckpoints(fromIndex: number, toIndex: number): void {
    this.checkpointsSignal.update((checkpoints) => {
      const reordered = [...checkpoints];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);
      const next = reordered.map((cp, index) => ({ ...cp, sortOrder: index + 1 }));
      persistCheckpointPool(next);
      return next;
    });
  }
}

function loadCheckpointPool(): Checkpoint[] {
  const seed = structuredClone(SHOP_CHECKPOINTS);
  const seedById = new Map(seed.map((cp) => [cp.id, cp]));
  const storedVersion = Number(localStorage.getItem(STORAGE_VERSION_KEY) ?? '1');

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setCheckpointPoolVersion(CHECKPOINT_POOL_DEFAULTS_VERSION);
      return seed;
    }
    const stored = JSON.parse(raw) as Checkpoint[];
    if (!Array.isArray(stored) || stored.length === 0) {
      setCheckpointPoolVersion(CHECKPOINT_POOL_DEFAULTS_VERSION);
      return seed;
    }

    const storedIds = new Set(stored.map((cp) => cp.id));
    let merged = [...stored];
    for (const checkpoint of seed) {
      if (!storedIds.has(checkpoint.id)) {
        merged.push(checkpoint);
      }
    }

    if (storedVersion < CHECKPOINT_POOL_DEFAULTS_VERSION) {
      merged = merged.map((cp) => {
        const seedCheckpoint = seedById.get(cp.id);
        return seedCheckpoint ? { ...cp, isEnabled: seedCheckpoint.isEnabled } : cp;
      });
      merged.sort((a, b) => a.sortOrder - b.sortOrder);
      persistCheckpointPool(merged);
      setCheckpointPoolVersion(CHECKPOINT_POOL_DEFAULTS_VERSION);
      return merged;
    }

    return merged.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch {
    setCheckpointPoolVersion(CHECKPOINT_POOL_DEFAULTS_VERSION);
    return seed;
  }
}

function setCheckpointPoolVersion(version: number): void {
  try {
    localStorage.setItem(STORAGE_VERSION_KEY, String(version));
  } catch {
    // Ignore quota / private-mode errors.
  }
}

function persistCheckpointPool(checkpoints: Checkpoint[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checkpoints));
  } catch {
    // Ignore quota / private-mode errors.
  }
}
