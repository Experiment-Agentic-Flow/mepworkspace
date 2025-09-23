import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-confirmation-popup',
  templateUrl: './confirmation-popup.component.html',
  styleUrl: './confirmation-popup.component.scss',
  standalone: false,
})
export class ConfirmationPopupComponent {
  @Input() visible: boolean;
  @Output() closePopup = new EventEmitter<void>();
  @Output() proceed = new EventEmitter<void>();

  close(): void {
    this.closePopup.emit();
  }

  cancelFileProcessing(): void {
    this.proceed.emit();
  }
}
