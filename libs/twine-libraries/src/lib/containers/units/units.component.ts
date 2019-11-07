import { Component, OnInit, ViewChild } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { UnitsFacade, UnittypesFacade, UnitsystemsFacade } from '@hcworkspace/twine-persist';
import { UnitSystemVM } from 'apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from 'apps/twineui/src/app/viewModel/unittype';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { TwineCommon } from '../../utils/common/common';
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
      this.setUpUnits([...results.sort((a, b) => {
        if (a.isBaseUnit && !b.isBaseUnit) {
          return -1;
        }

        if (!a.isBaseUnit && b.isBaseUnit) {
          return 1;
        }

        if (a.isDefault && !b.isDefault) {
          return -1;
        }

        if (!a.isDefault && b.isDefault) {
          return 1;
        }

        return 0;
      })]);
    });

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

    this.unitsFacade.loadAllUnits();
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
      unit.unit = '';
      unit.unitTypeId = this.unitTypes.find(ut => ut.typeName == 'Count').id;
      unit.unitSystemId = this.unitSystems.find(us => us.systemName == 'None').id;
      let unitRow = EditingUnitRow.fromUnitVM(unit);
      unitRow.isExpanded = true;
      this.allUnits.push(unitRow);

      setTimeout(() => {
        if (unitRow.unitInput) {
          unitRow.unitInput.input.nativeElement.focus();
        }
      }, 0);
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

  setUpUnits(results: UnitDto[]) {
    let units = results.filter(unit => !unit.isDeleted);

    if (units && units.length > 0) {
      if (this.allUnits != null && this.allUnits.length > 0) {
        let deletedUnits: EditingUnitRow[] = [];
        this.allUnits
          .filter(eu => !eu.isNewUnit)
          .forEach(eu => {
            let unit = units.find(u => u.id === eu.unit.id);

          if (unit) {
            eu.unit.loadFromDto(unit);
            if (!eu.unitHasError && !eu.unitHasChanges) {
              eu.applyVMChanges();
            }
            units.remove(unit);
          }
          else {
            deletedUnits.push(eu);
          }
        });

        if (units.length > 0) {
          units.forEach(u => {
            let unit = this.allUnits.find(eu => eu.unitText === u.unit);
            if (unit) {
              unit.unit.loadFromDto(u);
              if (!unit.unitHasError && !unit.unitHasChanges) {
                unit.applyVMChanges();
              }
            }
            else {
              let unitVM = new UnitVM();
              unitVM.loadFromDto(u);
              this.allUnits.push(EditingUnitRow.fromUnitVM(unitVM));
            }
          });
        }

        if (deletedUnits.length > 0) {
          deletedUnits.forEach(unit => {
            this.allUnits.remove(unit);
          });
        }
      } else {
        this.allUnits = units.map(result => {
          let unitVM = new UnitVM();
          unitVM.loadFromDto(result);
          return EditingUnitRow.fromUnitVM(unitVM);
        });
      }
    } else {
      this.allUnits = [];
    }
  }

  onUnitsScroll(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    TwineCommon.hideDropdownOnScroll();
  }
}