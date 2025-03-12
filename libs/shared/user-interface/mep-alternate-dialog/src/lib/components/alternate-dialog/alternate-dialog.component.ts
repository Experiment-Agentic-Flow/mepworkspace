import { Component, Input } from "@angular/core";
import { ItemDetails } from "../../model/item-details.model";

@Component({
  selector: 'mep-alternate-dialog',
  templateUrl: './alternate-dialog.component.html',
  styleUrls: ['./alternate-dialog.component.scss'],
  standalone: false
})
export class AlternateDialogComponent {
  @Input() title: string;
  @Input() itemDetails: ItemDetails;

  readonly translationBaseSelector = 'alternateDialog';

  displayValue(value: string) {
    return (value !== undefined && value !== null) ? value : '-';
  }
 }
