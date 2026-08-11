import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  input,
  output,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'mep-confirmation-modal',
  imports: [],
  templateUrl: './confirmation-modal.component.html',
  styleUrls: ['./confirmation-modal.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[style.--bm-modal-width]': 'width()',
  },
})
export class ConfirmationModalComponent {
  private readonly modalElement = viewChild<ElementRef<HTMLElement>>('modalElement');

  readonly heading = input<string>('');
  readonly message = input<string>('');
  readonly confirmButtonText = input<string>('OK');
  readonly cancelButtonText = input<string>('Cancel');
  readonly confirmButtonColor = input<string>('danger');
  readonly width = input<string>('383px');
  readonly confirmed = output<boolean>();

  open(): void {
    const dialog = this.modalElement()?.nativeElement.querySelector<HTMLDialogElement>('dialog');
    dialog?.showModal();
  }

  confirm(isConfirmed: boolean): void {
    const dialog = this.modalElement()?.nativeElement.querySelector<HTMLDialogElement>('dialog');
    dialog?.close();
    this.confirmed.emit(isConfirmed);
  }
}
