import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  PLATFORM_ID,
  Inject,
  OnDestroy,
  effect,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  ModusWcModalComponent,
  ModusWcButtonComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';

/** Unique ID counter for modal instances (supports multiple modals on same page) */
let modalIdCounter = 0;

@Component({
  selector: 'fabui-modal',
  standalone: true,
  imports: [CommonModule, ModusWcModalComponent, ModusWcButtonComponent, ModusWcIconComponent],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent implements OnDestroy {
  visible = input(false);
  title = input('');
  subtitle = input('');
  width = input('800px');
  maxWidth = input('90vw');
  maxHeight = input('90vh');
  closeOnBackdropClick = input(true);

  closed = output<void>();

  /** Unique modal ID for showModal/close (modal-id is applied to inner <dialog>) */
  readonly modalId = `fabui-modal-${++modalIdCounter}`;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    effect(() => {
      this.visible();
      if (isPlatformBrowser(this.platformId)) {
        this.syncVisibility();
      }
    });
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getDialogEl()?.close();
      document.body.style.overflow = '';
    }
  }

  private syncVisibility(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    // The inner <dialog> is rendered by modus-wc-modal after Angular processes its
    // inputs. On first open this can take more than one microtask (web component
    // upgrade + render), so retry across a few animation frames before giving up.
    this.applyDialogState(10);
  }

  private applyDialogState(retriesLeft: number): void {
    const dialog = this.getDialogEl();
    if (!dialog) {
      if (retriesLeft > 0) {
        requestAnimationFrame(() => this.applyDialogState(retriesLeft - 1));
      }
      return;
    }
    if (this.visible()) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = '';
    }
  }

  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId) as HTMLDialogElement | null;
  }

  onModalClose(): void {
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
    this.closed.emit();
  }

  close(): void {
    this.closed.emit();
  }
}
