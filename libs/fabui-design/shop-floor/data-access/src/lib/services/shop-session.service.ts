import { Injectable, computed, signal } from '@angular/core';
import { MOCK_WORKERS } from '@hcworkspace/fabui-design/shared/data-access';
import { STORAGE_KEYS } from '@hcworkspace/fabui-design/shared/util';
import { ShopFilterPreferences, WorkerSession } from '../models/shop-session.model';

const SHOP_ACTIVE_WORKER_KEY = 'fabui-shop-active-worker';
const SHOP_FILTERS_KEY_PREFIX = 'fabui-shop-filters';

const DEFAULT_FILTERS: ShopFilterPreferences = {
  workshopSlug: 'pipe-shop',
  workAreaSlug: 'all',
  department: 'Fabrication',
  checkpointId: 'all',
  searchTerm: '',
  doneWindow: '3d',
};

@Injectable({ providedIn: 'root' })
export class ShopSessionService {
  readonly workers = signal(MOCK_WORKERS.filter((w) => w.active));
  readonly activeSession = signal<WorkerSession | null>(null);
  readonly currentFilters = signal<ShopFilterPreferences>(DEFAULT_FILTERS);
  readonly showSwitcherOverlay = signal(false);
  readonly hasActiveWorker = computed(() => !!this.activeSession());

  constructor() {
    this.restoreWorker();
  }

  openWorkerSwitcher(): void {
    this.showSwitcherOverlay.set(true);
  }

  closeWorkerSwitcher(): void {
    this.showSwitcherOverlay.set(false);
  }

  switchWorker(workerId: string): void {
    const worker = this.workers().find((entry) => entry.id === workerId);
    if (!worker) return;
    const session: WorkerSession = {
      workerId: worker.id,
      workerName: worker.name,
      workerInitials: worker.initials,
      startedAtIso: new Date().toISOString(),
      avatarColor: worker.avatarColor,
    };
    this.activeSession.set(session);
    localStorage.setItem(SHOP_ACTIVE_WORKER_KEY, worker.id);
    this.currentFilters.set(this.readFilters(worker.id));
    this.closeWorkerSwitcher();
  }

  updateFilters(patch: Partial<ShopFilterPreferences>): void {
    const next = { ...this.currentFilters(), ...patch };
    this.currentFilters.set(next);
    const active = this.activeSession();
    if (active) {
      localStorage.setItem(`${SHOP_FILTERS_KEY_PREFIX}-${active.workerId}`, JSON.stringify(next));
    }
  }

  leaveShopMode(): void {
    localStorage.setItem(STORAGE_KEYS.projectsViewMode, 'table');
  }

  private restoreWorker(): void {
    const savedWorkerId = localStorage.getItem(SHOP_ACTIVE_WORKER_KEY);
    if (!savedWorkerId) {
      this.showSwitcherOverlay.set(true);
      return;
    }
    const match = this.workers().find((worker) => worker.id === savedWorkerId);
    if (!match) {
      this.showSwitcherOverlay.set(true);
      return;
    }
    this.activeSession.set({
      workerId: match.id,
      workerName: match.name,
      workerInitials: match.initials,
      startedAtIso: new Date().toISOString(),
      avatarColor: match.avatarColor,
    });
    this.currentFilters.set(this.readFilters(match.id));
  }

  private readFilters(workerId: string): ShopFilterPreferences {
    const raw = localStorage.getItem(`${SHOP_FILTERS_KEY_PREFIX}-${workerId}`);
    if (!raw) return DEFAULT_FILTERS;
    try {
      const parsed = JSON.parse(raw) as Partial<ShopFilterPreferences>;
      const merged = { ...DEFAULT_FILTERS, ...parsed };
      if (!('department' in parsed)) {
        merged.department = DEFAULT_FILTERS.department;
      }
      return merged;
    } catch {
      return DEFAULT_FILTERS;
    }
  }
}
