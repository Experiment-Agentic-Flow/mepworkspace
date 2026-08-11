import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { PopupConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BasePopupComponent {
  @Input() visible: boolean = false;
  @Input() popupConfig: PopupConfig;
  @Output() closePopup = new EventEmitter<void>();

  get enableBodyScrollCheck(): boolean {
    return this.popupConfig?.enableBodyScroll ?? true;
  }

  onPopupHidden(): void {
    this.closePopup.emit();
  }
}
