import { Component, Input } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import 'rxjs/add/operator/map';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss']
})
export class WbsItemsContainerComponent {
  @Input() wbsHierarchies;
  public wbs: EditingWbsRow;
  @Input('wbs') set setLevel(value: EditingWbsRow) {
    if (value != null) {
      this.wbs = value;
    }
  }
  @Input() parentWbses: EditingWbsRow[];
  @Input() allWbses:EditingWbsRow[];
  @Input() showSettingsPanel: boolean = false;

  // wbs type table data
  moreMenuItems: DropdownItem[] = [];
  deleteText: string = '';
}
