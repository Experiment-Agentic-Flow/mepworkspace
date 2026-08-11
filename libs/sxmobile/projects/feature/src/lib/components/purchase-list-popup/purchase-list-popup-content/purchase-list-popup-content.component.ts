import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { EMPTY_DETAILS_DASH } from '../../../assets/constants/product-info.contstans';

@Component({
  selector: 'mep-purchase-list-popup-content',
  templateUrl: './purchase-list-popup-content.component.html',
  styleUrl: './purchase-list-popup-content.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PurchaseListPopupContentComponent {
  @Input() selectedList: PurchaseList | PresetList;
  protected readonly EMPTY_DETAILS_DASH = EMPTY_DETAILS_DASH;
}
