import { Component, Input } from '@angular/core';
import {
  Product,
  productTileLinkText,
  productTileLinkIcon
} from '@hcworkspace/vendorweb3d/homepage/model';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
})
export class ProductTileComponent {
  @Input() product: Product;
  linkText = productTileLinkText;
  linkIcon = productTileLinkIcon;
}
