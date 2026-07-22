import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-guest-popup-title',
  templateUrl: './guest-popup-title.component.html',
  styleUrl: './guest-popup-title.component.scss',
  standalone: false,
})
export class GuestPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  close() {
    this.closePopup.emit();
  }
}
