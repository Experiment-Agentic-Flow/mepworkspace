import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { PresetList, PurchaseList, PurchaseListItemType } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-purchase-list-item',
  templateUrl: './purchase-list-item.component.html',
  styleUrl: './purchase-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PurchaseListItemComponent {
  @Input() item: PurchaseList | PresetList;
  @Input() isPresetList: boolean;
  @Input() type: string;
  readonly PurchaseListItemType = PurchaseListItemType;
}
