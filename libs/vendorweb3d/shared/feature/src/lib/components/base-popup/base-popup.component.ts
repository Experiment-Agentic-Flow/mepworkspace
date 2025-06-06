import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PopupConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
  standalone: false
})
export class BasePopupComponent {
  @Input() visible: boolean = false;
  @Input() popupConfig: PopupConfig;
  @Output() closePopup = new EventEmitter<void>();

  onPopupHidden(): void {
    this.closePopup.emit();
  }
}
