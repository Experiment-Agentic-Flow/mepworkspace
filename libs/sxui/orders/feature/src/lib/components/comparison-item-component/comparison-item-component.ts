import { Component, Input } from '@angular/core';
import { ItemDetails } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';

@Component({
  selector: 'mep-comparison-item',
  templateUrl: './comparison-item-component.html',
  styleUrls: ['./comparison-item-component.scss'],
  standalone: false,
})
export class ComparisonItemComponent {
  readonly translationBaseSelector = 'orders.comparisonItem';

  @Input() originalItem: ItemDetails;
  @Input() alternateItem: ItemDetails;
}
