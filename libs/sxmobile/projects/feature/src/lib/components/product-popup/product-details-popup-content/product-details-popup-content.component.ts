import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { EMPTY_DETAILS_DASH } from '../../../assets/constants/product-info.contstans';

@Component({
  selector: 'mep-product-details-popup-content',
  templateUrl: './product-details-popup-content.component.html',
  styleUrl: './product-details-popup-content.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProductDetailsPopupContentComponent {
  @Input() product: ProductItem;
  protected readonly EMPTY_DETAILS_DASH = EMPTY_DETAILS_DASH;
}
