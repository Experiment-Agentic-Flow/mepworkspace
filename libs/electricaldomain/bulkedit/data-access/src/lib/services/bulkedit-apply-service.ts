import { Injectable, signal } from '@angular/core';

export type ApplyHandler = () => void;

/**
 * Shared service that allows child bulk-edit views (cable, load, etc.)
 * to register their specific apply logic, and the parent BulkEditComponent
 * to trigger it from the common Apply button.
 */
@Injectable({
  providedIn: 'root',
})
export class BulkEditApplyService {
  private applyHandler: ApplyHandler | null = null;

  // Whether a batch apply is currently in progress.
  readonly applying = signal(false);

  // Register the active child's apply callback.
  register(handler: ApplyHandler): void {
    this.applyHandler = handler;
  }

  // Unregister when the child is destroyed.
  unregister(): void {
    this.applyHandler = null;
  }

  // Called by the parent Apply button.
  triggerApply(): void {
    this.applyHandler?.();
  }

  // Whether a handler is currently registered.
  get hasHandler(): boolean {
    return this.applyHandler !== null;
  }
}
