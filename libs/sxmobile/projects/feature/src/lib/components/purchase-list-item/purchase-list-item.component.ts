import { Component, Input } from '@angular/core';
import { PurchaseList } from '../../../../../model/src/lib/models/purchase-list';
import { PresetList } from '../../../../../model/src/lib/models/preset-list';

@Component({
  selector: 'mep-purchase-list-item',
  templateUrl: './purchase-list-item.component.html',
  styleUrl: './purchase-list-item.component.scss',
})
export class PurchaseListItemComponent {
  @Input() item: PurchaseList | PresetList;
  @Input() isPresetList: boolean;
}
