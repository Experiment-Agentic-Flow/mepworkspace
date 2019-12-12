import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { UnitsFacade, UnittypesFacade, UnitsystemsFacade } from '@hcworkspace/twine-persist';
import { UnitSystemVM } from 'apps/twineui/src/app/viewModel/unitsystem';
import { UnitTypeVM } from 'apps/twineui/src/app/viewModel/unittype';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { TwineCommon } from '../../utils/common/common';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { Subject, forkJoin, Observable, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './unit.component.html',
  styleUrls: ['./unit.component.scss']
})
export class UnitComponent implements OnInit, OnDestroy {
  @ViewChild('unitCantDeleteModal', { static: true }) unitCantDeleteModal: BsSimpleModalComponent;
  readonly breadcrumbItems: [string, string][] = [];
  allUnits: EditingUnitRow[] = [];
  allUnitsDto: UnitDto[] = [];
  public unitTypes: UnitTypeVM[] = [];
  public unitSystems: UnitSystemVM[] = [];
  private unitsLoading: boolean = false;
  private unitTypesOrSystemsLoading: boolean = false;
  private unsubscribe = new Subject<void>();

  constructor(
    public unitsFacade: UnitsFacade,
    private unitTypesFacade: UnittypesFacade,
    private unitSystemsFacade: UnitsystemsFacade,
    private readonly _snackbarService: SnackbarService
  ) { }

  ngOnInit() {
    this.unitsFacade.allUnits$.pipe(takeUntil(this.unsubscribe)).subscribe(results => {
      this.setUpUnits([...results]);
      this.allUnits = [...this.allUnits];
      this.allUnitsDto = [...results];
      this.unitsLoading = false;
    });

    this.unitsFacade.createdId$.pipe(takeUntil(this.unsubscribe)).subscribe(createdId => {
      if (createdId) {
        let unit = this.allUnits.find(unit => unit.unit.id === createdId);
        if (unit) {
          this.showSnackbar('UnitsComponent_UnitsAdded', [], SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);
        }
      }
      this.unitsFacade.clearCreatedUnit();
    });

    this.setBreadcrumbs('UNITS TABLE');

    combineLatest([this.unitTypesFacade.allUnittypes$, this.unitSystemsFacade.allUnitsystems$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([allTypes, allSystems]) => {
        if (this.unitTypesOrSystemsLoading) {
          let loadCount = 0;
          if (allTypes && allTypes.length > 0) {
            loadCount++;
            let unitTypes = allTypes.map(dto => {
              const unitType = new UnitTypeVM();
              unitType.loadFromDto(dto);
              return unitType;
            });
            this.unitTypes = unitTypes.sort((a, b) => a.typeName.localeCompare(b.typeName));
          }

          if (allSystems && allSystems.length > 0) {
            loadCount++;
            this.unitSystems = allSystems.map(dto => {
              const unitSystem = new UnitSystemVM();
              unitSystem.loadFromDto(dto);
              return unitSystem;
            });
          }

          if (loadCount == 2) {
            this.unitTypesOrSystemsLoading = false;
            this.unitsFacade.loadAllUnits();
          }
        }
      })

    this.unitsFacade.deletedUnit$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        let unit = this.allUnits.find(unit => unit.unit.id === id);

        if (unit) {
          unit.pendingDelete = false;

          this.showSnackbar(
            'UnitsRowComponent_UnitDeleted',
            [],
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.Undo,
            unit,
            this.onUndoDelete.bind(this)
          );
        }

        this.unitsFacade.clearDeletedUnit();
      }
    });

    this.unitsFacade.unitsError$.pipe(takeUntil(this.unsubscribe)).subscribe((error: { id: string; message: string; type: string }) => {
      if (error) {
        if (error.id && error.message) {
          let unit = this.allUnits.find(unit => unit.unit.id === error.id);
          if (unit) {
            let messages = error.message.split('-');
            if (messages && messages.length > 0 && messages[0] === '424') {
              if (error.type === 'delete') {
                unit.pendingDelete = false;
                this.showCantDeleteModal();
              }
            } else {
              if (error.type === 'delete') {
                unit.pendingDelete = false;
              } else if (error.type === 'restore') {
                unit.unit.isDeleted = true;
                unit.pendingRestore = false;
              }
            }
          }
        }

        this.unitsFacade.clearUnitsError();
      }
    });

    this.unitsFacade.restoredUnit$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        let unit = this.allUnits.find(unit => unit.unit.id === id);

        if (unit && !unit.unit.isDeleted) {
          unit.pendingRestore = false;
          unit.applyVMChanges(this.allUnitsDto, true);
        }
        this.unitsFacade.clearRestoredUnit();
      }
    });

    this.setBreadcrumbs('UNITS TABLE');
    this.unitTypesFacade.loadAllUnitTypes();
    this.unitSystemsFacade.loadAllUnitSystems();
    this.unitsLoading = true;
    this.unitTypesOrSystemsLoading = true;
  }

  ngOnDestroy() {
    this._snackbarService.clearEntry();
    this.unitsFacade.clearUnits();
    this.unitTypesFacade.clearUnitTypes();
    this.unitSystemsFacade.clearUnitSystems();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  get hasUnitError(): boolean {
    return this.allUnits.any(
      unit => !unit.unit.isDeleted && (unit.isNewUnit || unit.unitHasError || unit.pendingDelete || unit.pendingRestore)
    );
  }

  addUnit() {
    if (!this.hasUnitError && !this.unitsLoading) {
      this.allUnits.forEach(units => (units.isExpanded = false));
      var unit = new UnitVM();
      unit.unit = '';
      let countUnit = this.allUnits.find(u => !u.unit.definition);
      if (countUnit) unit.definition = '1*' + countUnit.unit.unit;
      else unit.definition = '';

      unit.unitTypeId = this.unitTypes.find(ut => ut.typeName == 'Count').id;
      unit.unitSystemId = this.unitSystems.find(us => us.systemName == 'None').id;
      let unitRow = EditingUnitRow.fromUnitVM(unit, this.allUnits.map(e => e.unit));
      unitRow.isExpanded = true;
      unitRow.isRowSelected = true;
      unitRow.showCantDeleteModal = this.showCantDeleteModal.bind(this);
      this.allUnits = [...this.allUnits, unitRow];

      setTimeout(() => {
        if (unitRow.unitInput) {
          unitRow.unitInput.input.nativeElement.focus();
        }

        let divUnitRow = unitRow.divUnitRow;
        if (divUnitRow) {
          divUnitRow.scrollIntoView();
        }
      }, 0);
    }
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Units'), '/libraries/units']);
    this.breadcrumbItems.push([libName, '']);
  }

  setUpUnits(units: UnitDto[]) {
    let cloneUnits: UnitDto[] = [...units];

    if (units && units.length > 0) {
      if (this.allUnits != null && this.allUnits.length > 0) {
        let deletedUnits: EditingUnitRow[] = [];
        this.allUnits
          .filter(eu => !eu.isNewUnit)
          .forEach(eu => {
            let unit = units.find(u => u.id === eu.unit.id);

            if (unit) {
              eu.unit.loadFromDto(unit);
              if (!eu.unitHasError) {
                eu.applyVMChanges(cloneUnits);
              }
              units.remove(unit);
            } else {
              deletedUnits.push(eu);
            }
          });

        if (units.length > 0) {
          units.forEach(u => {
            let unit = this.allUnits.find(eu => eu.unitText === u.unit && eu.isNewUnit && eu.unit.isDeleted !== true);
            if (unit) {
              unit.isCreateSave = false;
              setTimeout(() => {
                if (unit.lastFocusElement && unit.divUnitRow.contains(unit.lastFocusElement)) {
                  unit.lastFocusElement.focus();
                } else {
                  unit.isRowSelected = true;
                  setTimeout(() => {
                    unit.unitInput.input.nativeElement.focus();
                  }, 0);
                }
              }, 0);
              unit.unit.loadFromDto(u);
              if (!unit.unitHasError) {
                unit.applyVMChanges(cloneUnits);
              }
            } else {
              let unitVM = new UnitVM();
              unitVM.loadFromDto(u);
              this.allUnits.push(EditingUnitRow.fromUnitVM(unitVM, units));
            }
          });
        }

        if (deletedUnits.length > 0) {
          deletedUnits.forEach(unit => {
            this.allUnits.remove(unit);
          });
        }
      } else {
        this.allUnits = units
          .sort((a, b) => {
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
          })
          .map(result => {
            let unitVM = new UnitVM();
            unitVM.loadFromDto(result);
            let eu = EditingUnitRow.fromUnitVM(unitVM, units);
            eu.showCantDeleteModal = this.showCantDeleteModal.bind(this);
            return eu;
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

  onUndoDelete(data: EditingUnitRow) {
    if (data) {
      let unit = this.allUnits.find(unit => unit.unit.id === data.unit.id);
      unit.unit.isDeleted = false;
      unit.pendingRestore = true;
      this.unitsFacade.restoreUnit(unit.unit.id);
    }
  }

  showSnackbar(
    message: string,
    messageArgs: string[],
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    let localizationMessage = LocalizationManager.getElementText(message, messageArgs);

    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('units', messageType, localizationMessage, actionType, data => action(data), data);
    } else {
      this._snackbarService.show('units', messageType, localizationMessage, actionType);
    }
  }

  showCantDeleteModal() {
    if (this.unitCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = LocalizationManager.getElementText('UnitsComponent_CantDeleteUnit');
      data.paragraphs = [LocalizationManager.getElementText('UnitsComponent_CantDeleteUnit_Paragraph')];

      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.unitCantDeleteModal.init(data);
      this.unitCantDeleteModal.show();
    }
  }

  unitCantDeleteOkClick() {
    let unit = this.allUnits.find(au => au.unitHasError);

    if (unit) {
      unit.setFocusOnErrorElement();
    }
  }

  onNewRowDelete(unit: EditingUnitRow) {
    this.allUnits.remove(unit);
    this.allUnits = [...this.allUnits];
  }

  get snackBarIsOpen(): boolean {
    return this._snackbarService.entry != undefined && this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo;
  }
}
