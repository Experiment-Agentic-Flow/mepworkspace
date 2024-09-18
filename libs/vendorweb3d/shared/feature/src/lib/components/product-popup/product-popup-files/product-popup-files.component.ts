import { Component, Input } from '@angular/core';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup-files',
  templateUrl: './product-popup-files.component.html',
  styleUrl: './product-popup-files.component.scss',
})
export class ProductPopupFilesComponent {
  @Input() files: ProductFile[];
}
