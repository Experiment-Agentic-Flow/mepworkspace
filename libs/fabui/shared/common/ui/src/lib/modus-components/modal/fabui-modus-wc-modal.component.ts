import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ModusWcModal } from '@trimble-oss/moduswebcomponents-angular';

let modalIdCounter = 0;

export type ModalResultAction = 'confirm' | 'cancel' | 'close';

export interface ModalResult<T = unknown> {
  action: ModalResultAction;
  data?: T;
}

/**
 * Thin Angular wrapper around `<modus-wc-modal>` that adds proper
 * open/close/toggle control and Angular-friendly events.
 *
 * The underlying `modus-wc-modal` exposes no open/close API — consumers
 * must call native `<dialog>` methods directly, which is awkward in Angular.
 * This wrapper bridges that gap with a declarative `visible` input, imperative
 * `show()` / `hide()` / `toggle()` methods, and typed `modalShow` / `modalClose` outputs.
 *
 * Use `confirm()` / `cancel()` to emit a structured result payload and close the modal.
 *
 * ## Declarative usage
 * ```html
 * <fabui-modus-wc-modal [visible]="isOpen()" (modalClose)="isOpen.set(false)">
 *   <div slot="header">Title</div>
 *   <div slot="content">Body</div>
 *   <div slot="footer"><button (click)="isOpen.set(false)">Close</button></div>
 * </fabui-modus-wc-modal>
 * ```
 *
 * ## Imperative usage
 * ```html
 * <fabui-modus-wc-modal #modal (modalClose)="onClose()">...</fabui-modus-wc-modal>
 * <button (click)="modal.show()">Open</button>
 * <button (click)="modal.confirm({ accepted: true })">Confirm</button>
 * <button (click)="modal.cancel({ reason: 'user' })">Cancel</button>
 * <button (click)="modal.toggle()">Toggle</button>
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-modal',
  standalone: true,
  imports: [ModusWcModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <modus-wc-modal
      [backdrop]="backdrop()"
      [customClass]="customClass()"
      [fullscreen]="fullscreen()"
      [modalId]="modalId()"
      [position]="position()"
      [showClose]="showClose()"
      [showFullscreenToggle]="showFullscreenToggle()"
      (close)="onNativeClose()"
    >
      <ng-content></ng-content>
    </modus-wc-modal>
  `,
})
export class FabuiModusWcModal {
  // ---- modus-wc-modal input mirrors ----

  /**
   * Controls the backdrop behaviour.
   * - `'default'` (default): Clicking outside the modal closes it.
   * - `'static'`: Clicking outside does nothing.
   */
  readonly backdrop = input<'default' | 'static' | undefined>(undefined);

  /** Additional CSS class applied to the modal host element. */
  readonly customClass = input<string | undefined>(undefined);

  /** When true, the modal fills the screen. */
  readonly fullscreen = input(false);

  /**
   * ID applied to the inner `<dialog>` element.
   * Used internally to call `showModal()` / `close()`.
   * Auto-generated if omitted — override only when you need a stable ID.
   */
  readonly modalId = input(`fabui-modal-${++modalIdCounter}`);

  /** Vertical position of the modal box. */
  readonly position = input<'bottom' | 'center' | 'top' | undefined>(undefined);

  /**
   * Whether to render the built-in close (×) button inside the modal header.
   * Defaults to `true`.
   */
  readonly showClose = input(true);

  /** Whether to show the fullscreen toggle button. */
  readonly showFullscreenToggle = input(false);

  // ---- Declarative open state ----

  /**
   * Declarative open/close toggle.
   * Pair with `(modalClose)` to keep in sync:
   * ```html
   * <fabui-modus-wc-modal [visible]="open()" (modalClose)="open.set(false)" />
   * ```
   */
  readonly visible = input(false);

  // ---- Outputs (modal-specific events) ----

  /** Emits after the modal becomes visible (via `visible` input or `show()` call). */
  readonly modalShow = output<void>();

  /**
   * Emits after the modal closes for any reason:
   * `visible` becoming false, `hide()` call, ESC key, or backdrop click.
   */
  readonly modalClose = output<void>();

  /** Emits a structured result when the modal closes. */
  readonly modalResult = output<ModalResult<unknown>>();

  private readonly platformId = inject(PLATFORM_ID);
  private static openModalCount = 0;
  private isOpen = false;
  private pendingResult: ModalResult<unknown> | null = null;
  private closeHandled = false;
  private dialogEl: HTMLDialogElement | null = null;
  private readonly dialogCloseHandler = () => this.handleDialogClose();

  constructor() {
    const destroyRef = inject(DestroyRef);

    // React to declarative `visible` input changes.
    effect(() => {
      this.visible();
      if (isPlatformBrowser(this.platformId)) {
        this.applyDialogState(10);
      }
    });

    // Ensure dialog is cleaned up on component destroy.
    destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.setOpenState(false);
        this.pendingResult = null;
        this.detachDialogListener();
        this.getDialogEl()?.close();
      }
    });
  }

  // ---- Imperative API ----

  /** Opens the modal programmatically. */
  show(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.requestOpen(10);
  }

  /** Closes the modal programmatically. */
  hide(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.requestClose();
  }

  /** Toggles the modal open or closed. */
  toggle(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.getDialogEl()?.open ? this.hide() : this.show();
  }

  /** Closes the modal with a confirm result payload. */
  confirm(data?: unknown): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.requestClose({ action: 'confirm', data });
  }

  /** Closes the modal with a cancel result payload. */
  cancel(data?: unknown): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.requestClose({ action: 'cancel', data });
  }

  // ---- Internal ----

  /** Called by the native `close` event forwarded from `modus-wc-modal`. */
  onNativeClose(): void {
    this.emitCloseResult();
  }

  /**
   * Syncs dialog open state to the current `visible()` value.
   * Retries via rAF to handle first-render web-component upgrade delay.
   */
  private applyDialogState(retriesLeft: number): void {
    const dialog = this.getDialogEl();

    if (!dialog) {
      if (retriesLeft > 0) {
        requestAnimationFrame(() => this.applyDialogState(retriesLeft - 1));
      }
      return;
    }

    this.attachDialogListener(dialog);

    if (this.visible()) {
      if (!dialog.open) {
        dialog.showModal();
        this.pendingResult = null;
        this.setOpenState(true);
        this.modalShow.emit();
      } else {
        this.setOpenState(true);
      }
    } else {
      if (dialog.open) {
        dialog.close();
      } else {
        this.setOpenState(false);
      }
    }
  }

  /**
   * Opens the dialog, with rAF retry for first-render web-component upgrade delay.
   * Used by the imperative `show()` API.
   */
  private requestOpen(retriesLeft: number): void {
    const dialog = this.getDialogEl();

    if (!dialog) {
      if (retriesLeft > 0) {
        requestAnimationFrame(() => this.requestOpen(retriesLeft - 1));
      }
      return;
    }

    this.attachDialogListener(dialog);

    if (!dialog.open) {
      dialog.showModal();
      this.pendingResult = null;
      this.setOpenState(true);
      this.modalShow.emit();
    }
  }

  private requestClose(result?: ModalResult<unknown>): void {
    this.pendingResult = result ?? null;
    this.getDialogEl()?.close();
  }

  private handleDialogClose(): void {
    this.emitCloseResult();
  }

  private emitCloseResult(): void {
    if (this.closeHandled) {
      return;
    }

    this.closeHandled = true;
    this.resetCloseHandled();
    this.setOpenState(false);

    const result = this.pendingResult ?? { action: 'close' };
    this.pendingResult = null;
    this.modalResult.emit(result);
    this.modalClose.emit();
  }

  private resetCloseHandled(): void {
    if (typeof queueMicrotask === 'function') {
      queueMicrotask(() => {
        this.closeHandled = false;
      });
      return;
    }

    Promise.resolve().then(() => {
      this.closeHandled = false;
    });
  }

  private attachDialogListener(dialog: HTMLDialogElement): void {
    if (this.dialogEl === dialog) {
      return;
    }

    this.detachDialogListener();
    this.dialogEl = dialog;
    this.dialogEl.addEventListener('close', this.dialogCloseHandler);
  }

  private detachDialogListener(): void {
    if (!this.dialogEl) {
      return;
    }

    this.dialogEl.removeEventListener('close', this.dialogCloseHandler);
    this.dialogEl = null;
  }

  private setOpenState(isOpen: boolean): void {
    if (this.isOpen === isOpen) {
      return;
    }

    this.isOpen = isOpen;
    this.updateBodyScrollLock(isOpen);
  }

  private updateBodyScrollLock(isOpen: boolean): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (isOpen) {
      FabuiModusWcModal.openModalCount += 1;
      document.body.style.overflow = 'hidden';
      return;
    }

    FabuiModusWcModal.openModalCount = Math.max(0, FabuiModusWcModal.openModalCount - 1);
    if (FabuiModusWcModal.openModalCount === 0) {
      document.body.style.overflow = '';
    }
  }

  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId()) as HTMLDialogElement | null;
  }
}
