import { Injectable, Signal, computed, signal } from '@angular/core';

/** Per Trimble Connect project: gate "New model" rows until the user runs a simulated Connect scan. */
export type NewModelScanState = 'idle' | 'scanning' | 'scanned';

/** Animations should match {@link NewModelScanService} timing (~2.5s). */
export const NEW_MODEL_SCAN_DURATION_MS = 2500;

const SCAN_DURATION_MS = NEW_MODEL_SCAN_DURATION_MS;

const idleOnlySignal: Signal<NewModelScanState> = computed(() => 'idle');

/**
 * Session-only scan state so project dashboard and viewer models tab stay in sync for the same TC project id.
 * Resets on full page reload.
 */
@Injectable({ providedIn: 'root' })
export class NewModelScanService {
  private readonly stateByProject = new Map<string, ReturnType<typeof signal<NewModelScanState>>>();
  private readonly timersByProject = new Map<string, ReturnType<typeof setTimeout>>();

  /**
   * Read-only signal for the given TC project id.
   * When `projectId` is null, always `'idle'`.
   */
  getState(projectId: string | null): Signal<NewModelScanState> {
    if (!projectId) {
      return idleOnlySignal;
    }
    let s = this.stateByProject.get(projectId);
    if (!s) {
      s = signal<NewModelScanState>('idle');
      this.stateByProject.set(projectId, s);
    }
    return s.asReadonly();
  }

  isScanned(projectId: string | null): boolean {
    if (!projectId) return false;
    return this.getState(projectId)() === 'scanned';
  }

  /**
   * Start or re-start the simulated Connect scan.
   * Safe to call while already `scanned` (re-scan for newly uploaded models).
   * No-op if `projectId` is null or a scan is already in progress.
   */
  startScan(projectId: string | null): void {
    if (!projectId) return;

    let s = this.stateByProject.get(projectId);
    if (!s) {
      s = signal<NewModelScanState>('idle');
      this.stateByProject.set(projectId, s);
    }

    if (s() === 'scanning') return;

    const prevTimer = this.timersByProject.get(projectId);
    if (prevTimer !== undefined) {
      clearTimeout(prevTimer);
      this.timersByProject.delete(projectId);
    }

    s.set('scanning');

    const timer = setTimeout(() => {
      s!.set('scanned');
      this.timersByProject.delete(projectId);
    }, SCAN_DURATION_MS);

    this.timersByProject.set(projectId, timer);
  }
}
