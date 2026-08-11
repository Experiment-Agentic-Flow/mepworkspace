import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-select-purchase-list-popup-content',
  templateUrl: './select-purchase-list-popup-content.component.html',
  styleUrl: './select-purchase-list-popup-content.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SelectPurchaseListPopupContentComponent {
  @Input() purchaseLists: PurchaseList[] | PresetList[];
  @Input() selectedList: PurchaseList | PresetList;
  @Output() listSelected = new EventEmitter<any>();

  selectItem(item: PurchaseList | PresetList) {
    this.selectedList = item;
    this.listSelected.emit(item);
  }
}
