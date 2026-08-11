import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ItemDetails } from '../../model/item-details.model';

@Component({
  selector: 'mep-alternate-dialog',
  templateUrl: './alternate-dialog.component.html',
  styleUrls: ['./alternate-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AlternateDialogComponent {
  @Input() title: string;
  @Input() itemDetails: ItemDetails;

  readonly translationBaseSelector = 'alternateDialog';

  displayValue(value: string) {
    return value !== undefined && value !== null ? value : '-';
  }
}
