import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Unit as UnitVM } from 'libs/units/src/lib/models/viewmodel/unit';
import { UnitsFacade, UnittypesFacade, UnitsystemsFacade } from '@hcworkspace/twine-persist';
import { UnitSystem as UnitSystemVM } from 'libs/units/src/lib/models/viewmodel/unitsystem';
import { UnitType as UnitTypeVM } from 'libs/units/src/lib/models/viewmodel/unittype';
import { UnitDto } from '@hcworkspace/twine-persist';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { BsSimpleModalComponent, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType, BaseModalData } from '@hcworkspace/twine-libraries';
import { EditingUnitRow } from '../models/units-model';

@Component({
  selector: 'hcworkspace-units',
  templateUrl: './unit.component.html',
  styleUrls: ['./unit.component.scss']
})
export class UnitComponent implements OnInit, OnDestroy {
  @ViewChild('unitCantDeleteModal', { static: false }) unitCantDeleteModal: BsSimpleModalComponent;
  readonly breadcrumbItems: [string, string][] = [];
  allUnits: EditingUnitRow[] = [];
  allUnitsDto: UnitDto[] = [];
  unitTypes: UnitTypeVM[] = [];
  unitSystems: UnitSystemVM[] = [];
  unitsLoaded = false;
  unitSystemsLoaded = false;
  unitTypesLoaded = false;
  unsubscribe = new Subject<void>();
  getElementText = this.translation.translate;

  constructor(
    public unitsFacade: UnitsFacade,
    private unitTypesFacade: UnittypesFacade,
    private unitSystemsFacade: UnitsystemsFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) { }

  ngOnInit() {
    this.unitsFacade.allUnits$.pipe(takeUntil(this.unsubscribe)).subscribe(results => {
      if (results) {
        this.setUpUnits([...results]);
        this.allUnits = [...this.allUnits];
        this.allUnitsDto = [...results];
      }
    });

    this.unitsFacade.createdId$.subscribe(createdId => {
      if (createdId) {
        let unit = this.allUnits.find(unit => unit.unit.id === createdId);
        if (unit) {
          this.showSnackbar(
            this.translation.translate('units.addSuccess'),
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.None
          );
        }
      }
      this.unitsFacade.clearCreatedUnit();
    });

    //only for testing purpose whether the updated observable is wroking or not
    this.unitsFacade.getUpdated$.subscribe(updated => {
      if (updated) {
        let unit = this.allUnits.find(unit => unit.unit.id === updated.id);
        if (unit) {
          this.showSnackbar(
            this.translation.translate('units.addSuccess'),
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.None
          );
        }
      }
      this.unitsFacade.clearUpdatedUnit();
    });

    this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));

    this.unitsFacade.deletedUnit$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        let unit = this.allUnits.find(unit => unit.unit.id === id);

        if (unit) {
          unit.pendingDelete = false;

          this.showSnackbar(
            this.translation.translate('units.deleteSuccess'),
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.Undo,
            unit,
            this.onUndoDelete.bind(this)
          );
        }

        this.unitsFacade.clearDeletedUnit();
      }
    });

    this.unitsFacade.unitsError$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((error: { id: string; message: string; type: string }) => {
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
          setTimeout(() => {
            unit.divUnitRow.scrollIntoView();
          }, 0)
        }
        this.unitsFacade.clearRestoredUnit();
      }
    });

    this.unitsFacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded: boolean) => {
      if (loaded) {
        this.unitsLoaded = true;

        this.unitTypesFacade.loadAllUnitTypes();
        this.unitSystemsFacade.loadAllUnitSystems();
      }
    });

    this.unitTypesFacade.allUnittypes$.pipe(takeUntil(this.unsubscribe)).subscribe(allTypes => {
      if (allTypes) {
        this.unitTypes = allTypes.map(dto => {
          const unitType = new UnitTypeVM();
          unitType.loadFromDto(dto);
          return unitType;
        });
      }
    });

    this.unitTypesFacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded: boolean) => {
      if (loaded) {
        this.unitTypesLoaded = true;
      }
    });

    this.unitSystemsFacade.allUnitsystems$.pipe(takeUntil(this.unsubscribe)).subscribe(allSystems => {
      if (allSystems) {
        this.unitSystems = allSystems.map(dto => {
          const unitSystem = new UnitSystemVM();
          unitSystem.loadFromDto(dto);
          return unitSystem;
        });
      }
    });

    this.unitSystemsFacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded: boolean) => {
      if (loaded) {
        this.unitSystemsLoaded = true;
      }
    });

    this.unitsFacade.loadAllUnits();

    this.translation.langChanges$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));
        if (this.unitsLoaded) {
          this.unitTypesFacade.loadAllUnitTypes();
          this.unitSystemsFacade.loadAllUnitSystems();
        }
      });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));
        if (this.unitsLoaded) {
          this.unitTypesFacade.loadAllUnitTypes();
          this.unitSystemsFacade.loadAllUnitSystems();
        }
      });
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
    if (!this.hasUnitError && !this.snackBarIsOpen && this.unitsLoaded) {
      this.allUnits.forEach(units => (units.isExpanded = false));
      var unit = new UnitVM();
      unit.unit = '';
      unit.definition = '';
      unit.unitTypeId = this.unitTypes.find(ut => ut.typeName == 'Count').id;
      unit.unitSystemId = this.unitSystems.find(us => us.systemName == 'None').id;
      let unitRow = EditingUnitRow.fromUnitVM(unit, this.allUnits.map(e => e.unit));
      let targetUnits = this.allUnits.filter(unit => unit.unitTypeId === unit.unitTypeId);

      if (targetUnits && targetUnits.length > 0) {
        unitRow.targetUnitID = targetUnits[0].unit.id;
        unitRow.unit.definition = `1*${targetUnits[0].unit.unit}/1`;
      }

      unitRow.isExpanded = true;
      unitRow.isRowSelected = true;
      unitRow.showCantDeleteModal = this.showCantDeleteModal.bind(this);
      this.allUnits = [...this.allUnits, unitRow];

      setTimeout(() => {
        if (unitRow.divUnitRow) {
          unitRow.divUnitRow.scrollIntoView();
        }

        if (unitRow.unitInput && unitRow.unitInput.input && unitRow.unitInput.input.nativeElement) {
          unitRow.unitInput.input.nativeElement.focus();
        }
      }, 0);
    }
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push([this.translation.translate('units.breadcrumbTitle'), '/libraries/units']);
    this.breadcrumbItems.push([this.translation.translate('units.breadcrumbTableName'), '']);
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
                  // } else {
                  //   unit.isRowSelected = true;
                  //   setTimeout(() => {
                  //     if (unit.unitInput) {
                  //       unit.unitInput.input.nativeElement.focus();
                  //     }
                  //   }, 0);
                }
              }, 0);
              unit.unit.loadFromDto(u);
              unit.applyVMChanges(cloneUnits);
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
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('units', messageType, message, actionType, data => action(data), data);
    } else {
      this._snackbarService.show('units', messageType, message, actionType);
    }
  }

  showCantDeleteModal() {
    if (this.unitCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('units.modalPopup.cantDeleteUnit');
      data.paragraphs = [this.translation.translate('units.modalPopup.cantDeleteUnitParagraph')];

      data.okText = this.translation.translate('ok');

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
    return (
      this._snackbarService.entry != undefined &&
      this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
    );
  }
}
