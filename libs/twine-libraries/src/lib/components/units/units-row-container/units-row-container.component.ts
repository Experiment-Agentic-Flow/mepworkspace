import { Component, OnInit, Input } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { ComboBoxComponent } from '../../../common/combobox/ComboBoxComponent';
import { BsComboBoxComponent } from '../../../common/BsComboBoxComponent';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';

import { UnitsTypeVM as Units } from '../../../../../../../apps/twineui/src/app/viewModel/units';
import { UnitsDto } from 'apps/twineui/src/app/dto/unit';

@Component({
  selector: 'hcworkspace-units-row-container',
  templateUrl: './units-row-container.component.html',
  styleUrls: ['./units-row-container.component.scss']
})
export class UnitsRowContainerComponent implements OnInit {
  @Input() units: Units;
  @Input() moreMenuItems: DropdownItem[];
  public unitLogic: TextInputLogic;
  public aliasesLogic: TextInputLogic;
  public nameLogic: TextInputLogic;

  moreItems: DropdownItem[] = [];

  constructor() {
    this.unitLogic = new TextInputLogic();
    this.aliasesLogic = new TextInputLogic();
    this.nameLogic = new TextInputLogic();
  }

  ngOnInit() {
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];
    return available;
  }

  moreClicked(key: string) {
    switch (key) {
      case MoreKeys.Delete:
        'TODO : Delete';
        break;
    }
  }

  get isNewRow(): boolean {
    return this.units == null || this.units.isNewUnit;
  }

  get getColor() {
    if (this.isNewRow) {
      return 'rgb(207, 225, 238)';
    } else {
      return '';
    }
  }

  get borderBottom() {
    if (this.isNewRow) {
      return 'none';
    } else {
      return null;
    }
  }
}
