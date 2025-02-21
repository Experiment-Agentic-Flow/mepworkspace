import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { PopupConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
  standalone: false
})
export class BasePopupComponent implements OnDestroy {
  @Input() visible: boolean = false;
  @Input() popupConfig: PopupConfig;
  @Output() closePopup = new EventEmitter<void>();

  onPopupShown(): void {
    document.body.style.overflow = 'hidden';
  }

  onPopupHidden(): void {
    document.body.style.overflow = '';
    this.closePopup.emit();
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }
}
