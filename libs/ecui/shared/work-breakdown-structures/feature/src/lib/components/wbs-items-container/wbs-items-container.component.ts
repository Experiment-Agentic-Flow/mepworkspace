import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';
import { WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss'],
  standalone: false
})
export class WbsItemsContainerComponent {
  // wbs type table data
  moreMenuItems: DropdownItem[] = [];
  deleteText = '';
  @Output() wbsDelete = new EventEmitter<{ showLoader: boolean }>();

  @Input() wbsTypes: WbsType[];

  public wbsItemRow: EditingWbsRow;
  @Input('wbsItemRow') set setWbsItemRow(value: EditingWbsRow) {
    if (value != undefined) {
      this.wbsItemRow = value;
    }
  }
  @Input() parentWbsRows: EditingWbsRow[];
  @Input() allWbsRows: EditingWbsRow[];
  @Input() showSettingsPanel = false;
  @Input() keyQuantityTypes: { name: string}[] = [];
  @Input() showKeyQuantityTypes: boolean = false;
  @Input() units: { code: string, name: string}[] = [];
  @Input() showUnits: boolean = false;
  @Input() queryWbsItemsInUse: (wbsItemIds: string[]) => Observable<boolean>;

  deleteAlert(event: { showLoader: boolean }) {
    this.wbsDelete.emit({ showLoader: event.showLoader });
  }
}
