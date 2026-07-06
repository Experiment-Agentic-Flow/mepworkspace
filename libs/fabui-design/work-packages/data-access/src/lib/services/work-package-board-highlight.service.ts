import { Injectable, signal } from '@angular/core';
import { WorkPackage } from '../models/work-package.model';

/** Shared highlight state for prioritization board sibling / multi-area cards. */
@Injectable({ providedIn: 'root' })
export class WorkPackageBoardHighlightService {
  readonly highlightedWpId = signal<string | null>(null);

  toggle(wpId: string): void {
    this.highlightedWpId.update((current) => (current === wpId ? null : wpId));
  }

  clear(): void {
    this.highlightedWpId.set(null);
  }

  isHighlighted(wp: WorkPackage): boolean {
    const hid = this.highlightedWpId();
    if (!hid) {
      return false;
    }
    return wp.id === hid || wp.splitFromId === hid;
  }
}
