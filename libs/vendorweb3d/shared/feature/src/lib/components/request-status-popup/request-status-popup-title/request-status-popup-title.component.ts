import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-request-status-popup-title',
  templateUrl: './request-status-popup-title.component.html',
  styleUrl: './request-status-popup-title.component.scss',
  standalone: false,
})
export class RequestStatusPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  constructor() {}

  close(): void {
    this.closePopup.emit();
  }
}
