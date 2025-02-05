import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-mobile-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
})
export class BasePopupComponent {
  @Input() visible: boolean = false;
  @Input() expand: boolean = false;
  @Input() popupConfig: BasePopupConfig;
  @Output() closePopup = new EventEmitter<void>();

  onPopupHidden(): void {
    this.closePopup.emit();
  }
}
