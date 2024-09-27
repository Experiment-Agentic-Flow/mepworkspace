import { Component, Input } from '@angular/core';
import { PopupType, ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';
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

  constructor(private PopupControlService: PopupControlService) {}

  displayPopup() {
    this.PopupControlService.switchPopup(true, PopupType.Product);
    this.PopupControlService.setData(this.item.data);
  }
}
