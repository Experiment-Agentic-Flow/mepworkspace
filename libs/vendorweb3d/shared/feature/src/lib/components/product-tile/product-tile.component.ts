import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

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
  @Output() productClicked = new EventEmitter<VirtualProduct>();

  protected readonly ProductTileType = ProductTileType;

  handleProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }
}
