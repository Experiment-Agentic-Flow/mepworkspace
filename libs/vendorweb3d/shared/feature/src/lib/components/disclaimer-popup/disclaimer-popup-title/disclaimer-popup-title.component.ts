import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-disclaimer-popup-title',
  templateUrl: './disclaimer-popup-title.component.html',
  styleUrl: './disclaimer-popup-title.component.scss',
  standalone: false,
})
export class DisclaimerPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  constructor() {}

  close(): void {
    this.closePopup.emit();
  }
}
