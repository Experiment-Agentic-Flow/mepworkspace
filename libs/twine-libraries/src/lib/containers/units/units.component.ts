import { Component, OnInit } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { UnitsTypeVM  as Units} from 'apps/twineui/src/app/viewModel/units';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss']
})
export class UnitsComponent implements OnInit {

  readonly breadcrumbItems: [string, string][] = [];
  moreMenuItems: DropdownItem[] = [];
  unitsData: Units[] = [];

  constructor() { }

  ngOnInit() {
    this.setBreadcrumbs('UNITS TABLE')
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  addLevel() {
      var units = new Units();
      this.unitsData.push(units);
  }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 280 + "px";
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Units'), '/libraries/units']);
    this.breadcrumbItems.push([libName, '']);
  }
}
