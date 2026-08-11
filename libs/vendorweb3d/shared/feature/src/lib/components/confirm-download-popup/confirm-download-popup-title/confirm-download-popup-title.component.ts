import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-confirm-download-popup-title',
  templateUrl: './confirm-download-popup-title.component.html',
  styleUrl: './confirm-download-popup-title.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConfirmDownloadPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  close(): void {
    this.closePopup.emit();
  }
}
