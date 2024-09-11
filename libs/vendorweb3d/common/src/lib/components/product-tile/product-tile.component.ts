import { Component, Input } from '@angular/core';
import { ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/common';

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

  protected readonly ProductTileType = ProductTileType;
}
