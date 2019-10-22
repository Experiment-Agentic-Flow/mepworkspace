import { Component, OnInit } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { UnitsFacade } from '@hcworkspace/twine-persist';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss']
})
export class UnitsComponent implements OnInit {
  readonly breadcrumbItems: [string, string][] = [];
  moreMenuItems: DropdownItem[] = [];
  allUnits: EditingUnitRow[] = [];

  constructor(public unitsFacade: UnitsFacade) {}

  ngOnInit() {
    this.unitsFacade.allUnits$.subscribe(results => {
      this.allUnits = [];
      results.forEach(result => {
        let unitVM = new UnitVM();
        unitVM.loadFromDto(result);
        let unitRow = EditingUnitRow.fromUnitVM(unitVM);
        this.allUnits.push(unitRow);
      });
    });

    this.unitsFacade.loadAllUnits();

    this.unitsFacade.createdId$.subscribe(createdId => {
      if (createdId) {
        this.allUnits.map(au => (au.unit.id = createdId.toString()));
      }
    });
    this.setBreadcrumbs('UNITS TABLE');
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  get hasUnitError(): boolean {
    return this.allUnits.any(unit => unit.isNewUnit || unit.unitHasError);
  }

  addLevel() {
    if (!this.hasUnitError) {
      this.allUnits.forEach(units => (units.isExpanded = false));
      var unit = new UnitVM();
      let unitRow = EditingUnitRow.fromUnitVM(unit);
      unitRow.isExpanded = true;
      this.allUnits.push(unitRow);

      setTimeout(() => {
        if (unitRow.unitInput) {
          unitRow.unitInput.input.nativeElement.focus();
        }
      });
    }
  }

  unitAdded(id: string) {
    // TODO: Snack Bar.
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Units'), '/libraries/units']);
    this.breadcrumbItems.push([libName, '']);
  }
}
