import { Component, Input } from "@angular/core";
import { AlternateItem } from "../../model/alternate-item.model";

@Component({
  selector: 'mep-alternate-dialog',
  templateUrl: './alternate-dialog.component.html',
  styleUrls: ['./alternate-dialog.component.scss'],
})
export class AlternateDialogComponent {

  @Input() isDialogVisible: boolean;
  @Input() alternateItem: AlternateItem;

  readonly translationBaseSelector = 'alternateDialog';

  constructor() { }

  displayValue(value: string) {
    return value !== undefined ? value : '-';
  }
 }
