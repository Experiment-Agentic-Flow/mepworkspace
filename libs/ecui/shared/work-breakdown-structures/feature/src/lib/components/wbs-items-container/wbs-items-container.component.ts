import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { EditingWbsRow } from '../../editing-wbs-row';
import { WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Observable } from 'rxjs';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [WbsItemRowComponent],
})
export class WbsItemsContainerComponent {
  // wbs type table data
  moreMenuItems: DropdownItem[] = [];
  deleteText = '';
  @Output() wbsDelete = new EventEmitter<{ showLoader: boolean }>();
  @Input() wbsTypes: WbsType[];
  @Input() wbsItemRow: EditingWbsRow;
  @Input() parentWbsRows: EditingWbsRow[];
  @Input() allWbsRows: EditingWbsRow[];
  @Input() showSettingsPanel = false;
  @Input() keyQuantityTypes: { name: string }[] = [];
  @Input() showKeyQuantityTypes: boolean = false;
  @Input() units: { code: string; name: string }[] = [];
  @Input() showUnits: boolean = false;
  @Input() queryWbsItemsInUse: (wbsItemIds: string[]) => Observable<boolean>;

  deleteAlert(event: { showLoader: boolean }) {
    this.wbsDelete.emit({ showLoader: event.showLoader });
  }
}
