import { Component, OnInit } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { UnitVM as Units } from 'apps/twineui/src/app/viewModel/unit';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { FocusHelper } from '../../utils/focus-helper/focus-helper';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss']
})
export class UnitsComponent implements OnInit {
  readonly breadcrumbItems: [string, string][] = [];
  moreMenuItems: DropdownItem[] = [];
  unitsData: Units[] = [];
  hasError: Boolean;

  public focusHelper = new FocusHelper();

  constructor(public unitsFacade: UnitsFacade) {}

  ngOnInit() {
    this.setBreadcrumbs('UNITS TABLE');
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    this.unitsFacade.allUnits$.subscribe(results => {
      this.unitsData = [];
      results.forEach(result => {
        if(!result.isDeleted){
          let unit = new Units();
          unit.loadFromDto(result);
          this.unitsData.push(unit)
        }
      })
    })
  }

  get adding() {
    return this.unitsData && this.unitsData.any(r => r.isNewUnit);
  }

  addLevel() {
    if(!this.adding && !this.hasError)
    var unit = new Units();
    this.unitsData.push(unit);
    this.scrollToBottom();
    this.focusHelper.requestFocusOnId("unit-name-" + unit.id);
  }

  private scrollToBottom(){
    const elem = document.getElementById("div-units-table") as HTMLElement;
    elem.scrollTop = elem.scrollHeight; 
  }

  unitAdded(id: string) {
    // TODO: Snack Bar.
  }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 280 + 'px';
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Units'), '/libraries/units']);
    this.breadcrumbItems.push([libName, '']);
  }
}
