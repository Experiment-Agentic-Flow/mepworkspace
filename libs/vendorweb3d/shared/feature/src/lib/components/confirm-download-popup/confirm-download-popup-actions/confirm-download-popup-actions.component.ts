import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-confirm-download-popup-actions',
  templateUrl: './confirm-download-popup-actions.component.html',
  styleUrl: './confirm-download-popup-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConfirmDownloadPopupActionsComponent {
  @Output() download = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  cancelAction() {
    this.cancel.emit();
  }

  downloadAction() {
    this.download.emit();
  }
}
