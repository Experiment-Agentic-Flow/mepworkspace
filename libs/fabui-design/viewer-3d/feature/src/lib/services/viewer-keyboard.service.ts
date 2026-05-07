import { Injectable, signal } from '@angular/core';

export interface ViewerKeyboardHandlerContext {
  selectedElements: () => string[];
  hasLoadedModel: () => boolean;
  pathSelectionMode: () => boolean;
  isAutoSelectionAllowed: () => boolean;
  getViewerInstance: () => unknown;
  onGrowSelection: (direction: 'forward' | 'backward') => void;
  onCancelPathSelectionMode: () => void;
  onDebugSelectedElements: () => void;
}

@Injectable({ providedIn: 'root' })
export class ViewerKeyboardService {
  readonly shiftHeld = signal<boolean>(false);
  readonly ctrlCmdHeld = signal<boolean>(false);

  private context: ViewerKeyboardHandlerContext | null = null;
  private boundKeyDown = this.handleKeyDown.bind(this);
  private boundKeyUp = this.handleKeyUp.bind(this);

  /**
   * Set the handler context (viewer refs and callbacks).
   * Must be called before registering listeners.
   */
  setContext(context: ViewerKeyboardHandlerContext): void {
    this.context = context;
  }

  /**
   * Clear the handler context.
   */
  clearContext(): void {
    this.context = null;
  }

  /**
   * Register capture-phase keyboard listeners.
   * Use capture phase so modifier keys are tracked even when the 3D viewer
   * web component stops event propagation.
   */
  registerListeners(): void {
    document.addEventListener('keydown', this.boundKeyDown, true);
    document.addEventListener('keyup', this.boundKeyUp, true);
  }

  /**
   * Unregister keyboard listeners.
   */
  unregisterListeners(): void {
    document.removeEventListener('keydown', this.boundKeyDown, true);
    document.removeEventListener('keyup', this.boundKeyUp, true);
  }

  /**
   * Reset modifier signals when window regains focus (e.g. after clicking outside iframe).
   */
  onWindowFocus(): void {
    this.shiftHeld.set(false);
    this.ctrlCmdHeld.set(false);
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Shift') this.shiftHeld.set(true);
    if (event.key === 'Control' || event.key === 'Meta') this.ctrlCmdHeld.set(true);

    const key = event.key.toLowerCase();

    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }

    const ctx = this.context;
    if (!ctx || !ctx.getViewerInstance() || !ctx.hasLoadedModel()) return;

    const selected = ctx.selectedElements();
    if (selected.length === 0) return;

    if (key === 'tab' && ctx.isAutoSelectionAllowed()) {
      event.preventDefault();
      if (event.shiftKey) ctx.onGrowSelection('backward');
      else ctx.onGrowSelection('forward');
    } else if (key === 'escape') {
      if (ctx.pathSelectionMode()) {
        event.preventDefault();
        ctx.onCancelPathSelectionMode();
      }
    } else if (key === 'd') {
      event.preventDefault();
      ctx.onDebugSelectedElements();
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    if (event.key === 'Shift') this.shiftHeld.set(false);
    if (event.key === 'Control' || event.key === 'Meta') this.ctrlCmdHeld.set(false);
  }
}
