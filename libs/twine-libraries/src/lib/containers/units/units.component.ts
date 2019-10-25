import { Component, OnInit, ViewChild } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { UnitsFacade, UnittypesFacade, UnitsystemsFacade } from '@hcworkspace/twine-persist';
import { UnitSystemVM } from 'apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from 'apps/twineui/src/app/viewModel/unittype';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss']
})
export class UnitsComponent implements OnInit {

  @ViewChild('truncateMaximumAliasChar', { static: true }) truncateMaximumAliasChar: BsSimpleModalComponent;
  readonly breadcrumbItems: [string, string][] = [];
  moreMenuItems: DropdownItem[] = [];
  allUnits: EditingUnitRow[] = [];
  public unitTypes: UnitTypeVM[] = [];
  public unitSystems: UnitSystemVM[] = [];

  constructor(
    public unitsFacade: UnitsFacade,
    private unitTypesFacade: UnittypesFacade,
    private unitSystemsFacade: UnitsystemsFacade
  ) {}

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

    // this.unitsFacade.createdId$.subscribe(createdId => {
    //   if (createdId) {
    //     this.allUnits.map(au => (au.unit.id = createdId.toString()));
    //   }
    // });
    this.setBreadcrumbs('UNITS TABLE');
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    this.unitTypesFacade.allUnittypes$.subscribe(allTypes => {
      if (allTypes) {
        let unitTypes = allTypes.map(dto => {
          const unitType = new UnitTypeVM();
          unitType.loadFromDto(dto);
          return unitType;
        });
        this.unitTypes = unitTypes.sort((a, b) => a.typeName.localeCompare(b.typeName));
      }
    });

    this.unitSystemsFacade.allUnitsystems$.subscribe(allSystems => {
      if (allSystems) {
        this.unitSystems = allSystems.map(dto => {
          const unitSystem = new UnitSystemVM();
          unitSystem.loadFromDto(dto);
          return unitSystem;
        });
      }
    });

    this.unitTypesFacade.loadAllUnitTypes();
    this.unitSystemsFacade.loadAllUnitSystems();
  }

  get hasUnitError(): boolean {
    return this.allUnits.any(unit => unit.isNewUnit || unit.unitHasError);
  }

  addUnit() {
    if (!this.hasUnitError) {
      this.allUnits.forEach(units => (units.isExpanded = false));
      var unit = new UnitVM();
      unit.unitTypeId = this.unitTypes.find(ut => ut.typeName == "Count").id;
      unit.unitSystemId = this.unitSystems.find(us => us.systemName == "US Customary").id;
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
