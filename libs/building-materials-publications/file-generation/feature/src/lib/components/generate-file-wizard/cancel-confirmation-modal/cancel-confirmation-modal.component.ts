import { Component, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, input, model, output, ViewChild } from '@angular/core';

@Component({
  selector: 'mep-cancel-confirmation-modal',
  imports: [],
  templateUrl: './cancel-confirmation-modal.component.html',
  styleUrls: ['./cancel-confirmation-modal.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CancelConfirmationModalComponent {
  @ViewChild('modalElement') modalElement: ElementRef<HTMLElement>;

  private readonly DIALOG_MAX_WIDTH = 383;

  readonly stickToElement = input<HTMLElement | null>(null);
  readonly canceled = output<boolean>();
  readonly open = model<boolean>(false);

  constructor() {
    effect(() => {
      this.syncModal(this.open());
    });
  }

  cancel(isCanceled: boolean): void {
    this.open.set(false);
    this.canceled.emit(isCanceled);
  }

  private syncModal(show: boolean): void {
    if (!this.modalElement) {
      return;
    }

    const dialog = this.modalElement.nativeElement.firstElementChild as HTMLDialogElement;

    if (show) {
      this.positionModal();
      dialog.showModal();
    } else {
      dialog.close();
    }
  }

  private positionModal(): void {
    if (!this.modalElement || !this.stickToElement()) {
      return;
    }

    const stickToEl = this.stickToElement();
    const dialogEl = this.modalElement.nativeElement.querySelector('.modus-wc-modal-box') as HTMLElement;

    const rect = stickToEl.getBoundingClientRect();

    dialogEl.style.maxWidth = `${this.DIALOG_MAX_WIDTH}px`;
    dialogEl.style.position = 'absolute';
    dialogEl.style.top = `${rect.bottom + window.scrollY}px`;
    dialogEl.style.left = `${rect.left - this.DIALOG_MAX_WIDTH + rect.width + window.scrollX}px`;
  }
}
