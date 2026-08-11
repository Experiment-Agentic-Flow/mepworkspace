import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  ElementRef,
  input,
  model,
  output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'mep-confirmation-modal',
  imports: [],
  templateUrl: './confirmation-modal.component.html',
  styleUrls: ['./confirmation-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ConfirmationModalComponent {
  @ViewChild('modalElement') modalElement: ElementRef<HTMLElement>;

  private readonly DIALOG_MAX_WIDTH = 383;

  readonly title = input<string>('');
  readonly message = input<string>('');
  readonly confirmButtonText = input<string>('OK');
  readonly cancelButtonText = input<string>('Cancel');
  readonly stickToElement = input<HTMLElement | null>(null);
  readonly confirmed = output<boolean>();

  readonly open = model<boolean>(false);

  constructor() {
    effect(() => {
      this.syncModal(this.open());
    });
  }

  confirm(isConfirmed: boolean): void {
    this.open.set(false);
    this.confirmed.emit(isConfirmed);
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
    const stickToEl = this.stickToElement();
    if (!this.modalElement || !stickToEl) {
      return;
    }

    const dialogEl = this.modalElement.nativeElement.querySelector('.modus-wc-modal-box') as HTMLElement;
    const stickRect = stickToEl.getBoundingClientRect();

    dialogEl.style.maxWidth = `${this.DIALOG_MAX_WIDTH}px`;
    dialogEl.style.position = 'absolute';

    dialogEl.style.top = `${stickRect.bottom}px`;
    dialogEl.style.left = `${stickRect.right - this.DIALOG_MAX_WIDTH}px`;

    const dialogRect = dialogEl.getBoundingClientRect();
    if (dialogRect.bottom > window.innerHeight) {
      dialogEl.style.top = `${stickRect.top - dialogRect.height}px`;
    }
  }
}
