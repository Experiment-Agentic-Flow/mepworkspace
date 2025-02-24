import { Component, EventEmitter, Input, Output } from '@angular/core';
import { EstimateDataAccess } from "@hcworkspace/ecui/shared/estimates/feature";
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';

@Component({
  // tslint:disable-next-line: component-selector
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

  @Input() wbsTypes;
  @Input() wbsTypeClient: number;
  public wbs: EditingWbsRow;
  @Input('wbs') set setLevel(value: EditingWbsRow) {
    if (value != undefined) {
      this.wbs = value;
    }
  }
  @Input() parentWbsRows: EditingWbsRow[];
  @Input() allWbsRows: EditingWbsRow[];
  @Input() showSettingsPanel = false;
  @Input() keyQuantityTypes: { name: string}[] = [];
  @Input() showKeyQuantityTypes: boolean = false;
  @Input() units: { code: string, name: string}[] = [];
  @Input() showUnits: boolean = false;
  @Input() estimateDataAccess: EstimateDataAccess;

  deleteAlert(event: { showLoader: boolean }) {
    this.wbsDelete.emit({ showLoader: event.showLoader });
  }
}
