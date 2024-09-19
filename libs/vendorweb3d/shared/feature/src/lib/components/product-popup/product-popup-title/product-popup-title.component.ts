import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-product-popup-title',
  templateUrl: './product-popup-title.component.html',
  styleUrl: './product-popup-title.component.scss',
})
export class ProductPopupTitleComponent {
  constructor(private popupControlService: PopupControlService) {}
  handlePopupHiding() {
    this.popupControlService.switchPopup(false);
    this.popupControlService.setData(null);
  }
}
