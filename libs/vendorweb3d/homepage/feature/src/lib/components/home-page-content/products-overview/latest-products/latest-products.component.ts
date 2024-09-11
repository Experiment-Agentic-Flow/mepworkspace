import { Component } from '@angular/core';
import {
  Product,
  productsData,
  productsTitleText,
  productsTitleIcon,
  productsLinkText,
  productsLinkIcon
} from '@hcworkspace/vendorweb3d/homepage/model';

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
  products: Product[] = productsData
}
