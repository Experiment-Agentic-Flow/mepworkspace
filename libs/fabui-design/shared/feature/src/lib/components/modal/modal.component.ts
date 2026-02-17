import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  PLATFORM_ID,
  Inject,
  OnDestroy,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ModusWcModalComponent, ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

/** Unique ID counter for modal instances (supports multiple modals on same page) */
let modalIdCounter = 0;

@Component({
  selector: 'fabui-modal',
  standalone: true,
  imports: [CommonModule, ModusWcModalComponent, ModusWcButtonComponent, ModusWcIconComponent],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
})
export class ModalComponent implements OnChanges, OnDestroy {
  @Input() visible = false;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() width = '800px';
  @Input() maxWidth = '90vw';
  @Input() maxHeight = '90vh';
  @Input() closeOnBackdropClick = true;

  @Output() closed = new EventEmitter<void>();

  /** Unique modal ID for showModal/close (modal-id is applied to inner <dialog>) */
  readonly modalId = `fabui-modal-${++modalIdCounter}`;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && isPlatformBrowser(this.platformId)) {
      this.syncVisibility();
    }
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
    // Defer to next tick so modus-wc-modal has rendered its inner dialog
    setTimeout(() => {
      const dialog = this.getDialogEl();
      if (!dialog) {
        return;
      }
      if (this.visible) {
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
    }, 0);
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
