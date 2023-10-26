import { Component, Input } from "@angular/core";
import { ItemDetails } from "libs/shared/user-interface/mep-alternate-dialog/src/lib/model/item-details.model";

@Component({
  selector: 'mep-comparison-item',
  templateUrl: './comparison-item-component.html',
  styleUrls: ['./comparison-item-component.scss']
})
export class ComparisonItemComponent {
  readonly translationBaseSelector = 'orders.comparisonItem';

  @Input() originalItem: ItemDetails;
  @Input() alternateItem: ItemDetails;
}
