import { Component } from '@angular/core';
import {
  productsData,
  productsTitleText,
  productsTitleIcon,
  productsLinkText,
  productsLinkIcon,
} from '@hcworkspace/vendorweb3d/homepage/model';
import { ProductTilePosition, ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-latest-products',
  templateUrl: './latest-products.component.html',
  styleUrl: './latest-products.component.scss',
})
export class LatestProductsComponent {
  titleText = productsTitleText;
  titleIcon = productsTitleIcon;
  linkText = productsLinkText;
  linkIcon = productsLinkIcon;
  products: VirtualProduct[] = productsData;
  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductTilePosition = ProductTilePosition;
}
