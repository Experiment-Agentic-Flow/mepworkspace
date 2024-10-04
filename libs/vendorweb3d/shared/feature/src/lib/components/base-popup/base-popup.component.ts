import { Component, Input, OnDestroy } from '@angular/core';
import { POPUP_DEFAULT_CONFIG, PopupConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
})
export class BasePopupComponent implements OnDestroy {
  @Input() visible: boolean = false;
  @Input() popupConfig?: PopupConfig = POPUP_DEFAULT_CONFIG;

  onPopupShown() {
    document.body.style.overflow = 'hidden';
  }

  onPopupHidden() {
    document.body.style.overflow = '';
  }

  ngOnDestroy() {
    document.body.style.overflow = '';
  }
}
