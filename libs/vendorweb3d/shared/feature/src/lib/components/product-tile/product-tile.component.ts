import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMAGE, ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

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

  isProductImageLoaded = false;

  protected readonly ProductTileType = ProductTileType;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  handleProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }
}
