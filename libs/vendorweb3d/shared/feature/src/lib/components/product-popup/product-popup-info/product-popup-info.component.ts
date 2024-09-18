import { Component, Input } from '@angular/core';
import { ProductCore } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup-info',
  templateUrl: './product-popup-info.component.html',
  styleUrl: './product-popup-info.component.scss',
})
export class ProductPopupInfoComponent {
  @Input() product: ProductCore;
}
