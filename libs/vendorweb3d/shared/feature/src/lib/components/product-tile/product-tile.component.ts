import { Component, Input } from '@angular/core';
import { ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
})
export class ProductTileComponent {
  @Input() item: VirtualProduct;
  @Input() type: string;
  @Input() itemHeight: number;
  @Input() position: string;
  @Input() margin: number;

  protected readonly ProductTileType = ProductTileType;

  constructor(private popupControlService: PopupControlService) {}

  displayPopup() {
    this.popupControlService.switchPopup(true);
    this.popupControlService.setData(this.item.data);
  }
}
