import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxPopupModule } from 'devextreme-angular/ui/popup';

@Component({
  selector: 'mep-confirmation-popup',
  templateUrl: './confirmation-popup.component.html',
  styleUrl: './confirmation-popup.component.scss',
  standalone: true,
  imports: [DxButtonModule, DxPopupModule],
})
export class ConfirmationPopupComponent {
  @Input() visible: boolean;
  @Input() fileName: string;
  @Output() closePopup = new EventEmitter<void>();
  @Output() proceed = new EventEmitter<void>();

  close(): void {
    this.closePopup.emit();
  }

  deleteFile(): void {
    this.proceed.emit();
  }
}
