import { Injectable, signal } from '@angular/core';
import { WorkPackage } from '../models/work-package.model';

/** Shared highlight state for prioritization board sibling / multi-area cards. */
@Injectable({ providedIn: 'root' })
export class WorkPackageBoardHighlightService {
  /** Group key: splitFromId for split siblings, or wp.id for multi-area / single cards. */
  readonly highlightedWpId = signal<string | null>(null);
  /** The individually clicked work package within the highlighted group. */
  readonly focusedWpId = signal<string | null>(null);

  toggle(groupId: string, focusedWpId?: string): void {
    const focused = focusedWpId ?? groupId;

    if (this.highlightedWpId() === groupId) {
      if (this.focusedWpId() === focused) {
        this.clear();
      } else {
        this.focusedWpId.set(focused);
      }
      return;
    }

    this.highlightedWpId.set(groupId);
    this.focusedWpId.set(focused);
  }

  /** Set highlight unconditionally (used when card selection drives highlight). */
  highlight(groupId: string, focusedWpId?: string): void {
    this.highlightedWpId.set(groupId);
    this.focusedWpId.set(focusedWpId ?? groupId);
  }

  /** Clear highlight only if the given id is currently the active group. */
  clearIfActive(groupId: string): void {
    this.highlightedWpId.update((current) => {
      if (current !== groupId) {
        return current;
      }
      this.focusedWpId.set(null);
      return null;
    });
  }

  clear(): void {
    this.highlightedWpId.set(null);
    this.focusedWpId.set(null);
  }

  isHighlighted(wp: WorkPackage): boolean {
    const groupId = this.highlightedWpId();
    if (!groupId) {
      return false;
    }
    return wp.id === groupId || wp.splitFromId === groupId;
  }

  isFocused(wp: WorkPackage): boolean {
    const focusedId = this.focusedWpId();
    return focusedId !== null && wp.id === focusedId;
  }
}
