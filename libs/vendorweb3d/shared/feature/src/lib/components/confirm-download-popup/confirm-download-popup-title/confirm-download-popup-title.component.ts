import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-confirm-download-popup-title',
  templateUrl: './confirm-download-popup-title.component.html',
  styleUrl: './confirm-download-popup-title.component.scss',
  standalone: false,
})
export class ConfirmDownloadPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  close(): void {
    this.closePopup.emit();
  }
}
