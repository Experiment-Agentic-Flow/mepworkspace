import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Unit as UnitVM, UnitRepository, UnitService } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitsFacade, EditingUnitRow } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitSystem as UnitSystemVM } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitType as UnitTypeVM } from '@hcworkspace/ecui/shared/units/data-access';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  BsSimpleModalComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  BaseModalData,
  SortingColumnHeadersLogic,  
  BreadcrumbItem,
  TitleBarService,
  TitleBarMode,
  SearchState
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils, FieldPath, TranslationLanguageChanged, DataType } from '@hcworkspace/ecui/utils-common';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitTypeTypeName } from '../../../../data-access/src/lib/models/dto/unittype';
import { UnitSystemName } from '../../../../data-access/src/lib/models/dto/unitsystem';
@Component({
  selector: 'twineworkspace-units',
  templateUrl: './unit.component.html',
  styleUrls: ['./unit.component.scss']
})
export class UnitComponent implements OnInit, OnDestroy {
  @ViewChild('unitCantDeleteModal') unitCantDeleteModal: BsSimpleModalComponent;
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  allUnitRows: EditingUnitRow[] = [];
  displayedUnitRows: EditingUnitRow[] = [];    
  allUnitsDto: UnitDto[] = [];
  unitTypes: UnitTypeVM[] = [];
  unitSystems: UnitSystemVM[] = [];
  unitsLoaded = false;
  unitsLoadFailed = false;
  unsubscribe = new Subject<void>();
  customTypeString = 'custom';
  showSpace = false;
  showTitleInTitleBar = true;
  public searchState = new SearchState();
  public columnHeadersLogic: SortingColumnHeadersLogic<EditingUnitRow>;  
  private translationLanguageChanged: TranslationLanguageChanged;
  
  constructor(
    public unitsFacade: UnitsFacade,
    private unitRepository: UnitRepository,
    private titleBarService: TitleBarService,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {
    this.columnHeadersLogic = new SortingColumnHeadersLogic<EditingUnitRow>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<EditingUnitRow>("unitCode"), DataType.String, false);    
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("units.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }


  ngOnInit() {
    //tslint:disable-next-line: deprecation
    this.unitsFacade.allUnitOfMeasureAndMetadata$.pipe(takeUntil(this.unsubscribe)).subscribe(results => {
      if (results) {
        results.unitType.forEach(ut => UnitTypeDto.transitionRepair(ut));

        results.uom.forEach(elem => { 
          UnitDto.transitionRepair(elem, results.uom, results.unitType);
        });

        // do unitSystems and unitTypes first!!!
        this.unitSystems = results.unitSystem.map(dto => {
          const unitSystem = new UnitSystemVM();
          unitSystem.loadFromDto(dto);
          return unitSystem;
        });

        const removedCustomType = results.unitType.filter(
          ut => ! FieldUtils.sameLocaleLowerCase(ut.typeName, this.customTypeString)
        );
        this.unitTypes = removedCustomType.map(dto => {
          const unitType = new UnitTypeVM();
          unitType.loadFromDto(dto);
          return unitType;
        });

        this.unitTypes.sort((a, b) => FieldUtils.compareStrings(a.typeName, b.typeName));

        this.setUpUnits([...results.uom]);
        this.allUnitRows = [...this.allUnitRows];
        this.allUnitsDto = [...results.uom];

        this.displayedUnitRows = [...this.allUnitRows];
        this.columnHeadersLogic.rows = this.displayedUnitRows;  
        this.columnHeadersLogic.sortRows();      
      }
    });

    //tslint:disable-next-line: deprecation
    // this.unitsFacade.createdId$.subscribe(createdId => {
    //   if (createdId) {
    //     const unit = this.allUnits.find(unit => unit.unit.id === createdId);
    //     if (unit) {
    //       this.showSnackbar(
    //         this.translation.translate('units.addSuccess'),
    //         SnackbarEntryMessageType.Success,
    //         SnackbarEntryActionType.None
    //       );
    //     }
    //   }
    //   this.unitsFacade.clearCreatedUnit();
    // });

    this.unitsFacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe(
      createdRecord => {
        if (createdRecord) {
          const unitRow = this.allUnitRows.find(unit => unit.unit.id === createdRecord.id);
          if (unitRow) {
            UnitVM.copyConvertAndDimension(unitRow.unit, createdRecord);   
            this.showSnackbar(this.translation.translate('units.addSuccess'));                             
          }
        }
        this.unitsFacade.clearCreatedUnit();        
      });

    this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));

    //tslint:disable-next-line: deprecation
    this.unitsFacade.deletedUnit$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        const unitRow = this.allUnitRows.find(unitRow => unitRow.unit.id === id);

        if (unitRow) {
          unitRow.pendingDelete = false;

          this.showSnackbar(
            this.translation.translate('units.deleteSuccess'),
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.Undo,
            unitRow,
            this.onUndoDelete.bind(this)
          );
        }

        this.unitsFacade.clearDeletedUnit();
      }
    });


    this.unitsFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(
      (unit: UnitDto) => {
        if (unit) {
            const unitRow = this.allUnitRows.find(ur => ur.unit.id === unit.id)
            if (unitRow) {
              UnitVM.copyConvertAndDimension(unitRow.unit, unit); 
            }
        }
        this.unitsFacade.clearUpdatedUnit();
      });
      

    this.unitsFacade.unitOfMeasureAndMetadataError$
      .pipe(takeUntil(this.unsubscribe))
      //tslint:disable-next-line: deprecation
      .subscribe((error: { id: string; message: string; type: string }) => {
        if (error) {
          if (error.type === 'load') {
            this.showSnackbar(
              this.translation.translate('units.loadFailed'),
              SnackbarEntryMessageType.Error
            );
            this.unitsLoadFailed = true;           
          } else if (error.id && error.message) {
            const unitRow = this.allUnitRows.find(unit => unit.unit.id === error.id);
            if (unitRow) {
              if (error.type === 'delete') {
                unitRow.pendingDelete = false;
                const messages = error.message.split('-');
                if (messages && messages.length > 0 && messages[0] === '424') {
                  this.showCantDeleteModal();
                }
              } else if (error.type === 'restore') {
                unitRow.unit.isDeleted = true;
                unitRow.pendingRestore = false;
              }  else if (error.type === 'create') {
                this.showSnackbar(
                  this.translation.translate('units.saveFailed'),
                  SnackbarEntryMessageType.Error
                );
              } else if (error.type === 'edit') {
                this.showSnackbar(
                  this.translation.translate('units.updateFailed'),
                  SnackbarEntryMessageType.Error
                );              
              } 
            }
          }

          this.unitsFacade.clearUnitsError();
        }
      });

    //tslint:disable-next-line: deprecation
    this.unitsFacade.restoredUnit$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        const unit = this.allUnitRows.find(unit => unit.unit.id === id);

        if (unit && !unit.unit.isDeleted) {
          unit.pendingRestore = false;
          unit.applyVMChanges(this.allUnitsDto, true);
          setTimeout(() => {
            unit.divUnitRow?.scrollIntoView();
          }, 0);
        }
        this.unitsFacade.clearRestoredUnit();
      }
    });

    //tslint:disable-next-line: deprecation
    this.unitsFacade.unitOfMeasureAndMetadataLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded: boolean) => {
      if (loaded) {
        this.unitsLoaded = true;
      }
    });

    this.unitsFacade.loadAllUnitOfMeasureAndMetadata();

    //tslint:disable-next-line: deprecation
    // this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
    //   this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));
    //   if (this.unitsLoaded) {
    //     this.unitsFacade.loadAllUnitOfMeasureAndMetadata();
    //   }
    // });

    // this.translation.events$
    //   .pipe(filter(e => e.type === 'translationLoadSuccess'))
    //   .pipe(takeUntil(this.unsubscribe))
    //   //tslint:disable-next-line: deprecation
    //   .subscribe(() => {
    //     this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));
    //   });
  }

  languageChanged() {
    this.setBreadcrumbs(this.translation.translate('units.breadcrumbTableName'));
    if (this.unitsLoaded) {
      this.unitsFacade.loadAllUnitOfMeasureAndMetadata();
    }
  
    this.setupTitleBarItem();
  }

  ngOnDestroy() {
    this._snackbarService.clearEntry();
    this.translationLanguageChanged.destroy();
    this.titleBarService.clear();    
    this.unitsFacade.clearUnits();
    this.unitRepository.reset();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  resortedRows() {
    // force angular to refresh with a new array
    this.displayedUnitRows = [...this.columnHeadersLogic.rows];
  }

  get hasUnitError(): boolean {
    return this.allUnitRows.any(
      unit => !unit.unit.isDeleted && (unit.isNewUnit || unit.unitHasError || unit.pendingDelete || unit.pendingRestore)
    );
  }

  addUnit() {
    if (!this.hasUnitError && !this.snackBarIsOpen && this.unitsLoaded) {
      this.allUnitRows.forEach(units => (units.isExpanded = false));
      const unit = new UnitVM();
      unit.code = '';
      unit.definition = '';
      unit.unitType = this.unitTypes.find(ut => ut.typeName === UnitTypeTypeName.Count);
      unit.unitSystem = this.unitSystems.find(us => us.systemName === UnitSystemName.None);
      const unitRow = EditingUnitRow.fromUnitVM(unit, this.allUnitRows.map(e => e.unit));
      const targetUnits = this.allUnitRows.filter(unit => unit.unitType?.id === unit.unitType?.id);

      if (targetUnits && targetUnits.length > 0) {
        unitRow.targetUnitID = targetUnits[0].unit.id;
        unitRow.unit.definition = `1*${targetUnits[0].unit.code}/1`;
      }

      unitRow.isExpanded = true;
      unitRow.isRowSelected = true;
      unitRow.showCantDeleteModal = this.showCantDeleteModal.bind(this);
      this.allUnitRows = [...this.allUnitRows, unitRow];
      this.displayedUnitRows = [...this.displayedUnitRows, unitRow];
      this.columnHeadersLogic.rows = this.displayedUnitRows;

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
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('units.breadcrumbTitle'), '/libraries/system-tables')
    );
    this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(this.translation.translate('units.breadcrumbTableName')));
  }

  setUpUnits(units: UnitDto[]) {
    const cloneUnits: UnitDto[] = [...units];

    if (units && units.length > 0) {
      if (this.allUnitRows != undefined && this.allUnitRows.length > 0) {
        const deletedUnits: EditingUnitRow[] = [];
        this.allUnitRows
          .filter(eu => !eu.isNewUnit)
          .forEach(eu => {
            const unit = units.find(u => u.id === eu.unit.id);

            if (unit) {
              eu.unit.loadFromDto(unit, this.unitTypes, this.unitSystems);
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
            const unitRow = this.allUnitRows.find(eu => eu.unitCode === u.code && eu.isNewUnit && eu.unit.isDeleted !== true);
            if (unitRow) {
              unitRow.isCreateSave = false;
              setTimeout(() => {
                if (unitRow.lastFocusElement && unitRow.divUnitRow.contains(unitRow.lastFocusElement)) {
                  unitRow.lastFocusElement.focus();
                  // } else {
                  //   unit.isRowSelected = true;
                  //   setTimeout(() => {
                  //     if (unit.unitInput) {
                  //       unit.unitInput.input.nativeElement.focus();
                  //     }
                  //   }, 0);
                }
              }, 0);
              unitRow.unit.loadFromDto(u, this.unitTypes, this.unitSystems);
              unitRow.applyVMChanges(cloneUnits);
            } else {
              const unitVM = new UnitVM();
              unitVM.loadFromDto(u, this.unitTypes, this.unitSystems);
              this.allUnitRows.push(EditingUnitRow.fromUnitVM(unitVM, units));
            }
          });
        }

        if (deletedUnits.length > 0) {
          deletedUnits.forEach(unit => {
            this.allUnitRows.remove(unit);
          });
        }
      } else {
        this.allUnitRows = units
          .sort((a, b) => {
            let cmp = Number(!a.isBaseUnit) - Number(!b.isBaseUnit);

            if (cmp === 0)
              cmp = Number(!a.isDefault) - Number(!b.isDefault);

            if (cmp === 0)
              cmp = FieldUtils.compareStrings(a.code, b.code);

            return cmp;
          })
          .map(result => {
            const unitVM = new UnitVM();
            unitVM.loadFromDto(result, this.unitTypes, this.unitSystems);
            const eu = EditingUnitRow.fromUnitVM(unitVM, units);
            eu.showCantDeleteModal = this.showCantDeleteModal.bind(this);
            return eu;
          });
      }
    } else {
      this.allUnitRows = [];
    }
  }

  onUndoDelete(data: EditingUnitRow) {
    if (data) {
      const unit = this.allUnitRows.find(unit => unit.unit.id === data.unit.id);
      unit.unit.isDeleted = false;
      unit.pendingRestore = true;
      this.unitsFacade.restoreUnit(unit.unit.id);
    }
  }

  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None,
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
    const unit = this.allUnitRows.find(au => au.unitHasError);

    if (unit) {
      unit.setFocusOnErrorElement();
    }
  }

  onNewRowDelete(unit: EditingUnitRow) {
    this.allUnitRows.remove(unit);
    this.allUnitRows = [...this.allUnitRows];
    this.displayedUnitRows.remove(unit);
    this.displayedUnitRows = [...this.displayedUnitRows];
    this.columnHeadersLogic.rows = this.displayedUnitRows;
  }

  showSpaceOnNewRowError(event: boolean) {
    this.showSpace = event;
    const divUnitRow = this.allUnitRows[this.allUnitRows.length - 1].divUnitRow;
    if(this.showSpace) {
      setTimeout(() => {
        if (divUnitRow && Object.keys(divUnitRow).length > 0) {
          divUnitRow.scrollIntoView();
        }
      });
    }
  }

  get snackBarIsOpen(): boolean {
    return (
      this._snackbarService.entry !== undefined &&
      this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
    );
  }

  onSearchClear() {
    this.searchState.searchInputText = "";
    this.displayedUnitRows = [...this.allUnitRows];
    this.columnHeadersLogic.rows = this.displayedUnitRows;  
    this.columnHeadersLogic.sortRows();          
  }

  onSearchGo() {
    if (this.searchState.searchInputText) {
      let searchText = this.searchState.searchInputText;
      if ( ! this.searchState.matchCase)
        searchText = FieldUtils.toLocaleLowerCase(searchText);    
      
      this.searchState.addToRecentText(this.searchState.searchInputText);
      this.displayedUnitRows = [];
      this.allUnitRows.forEach((unit) => {
        if (
          FieldUtils.findTextIn(unit.name, searchText, this.searchState.matchCase, this.searchState.matchWholeWord) ||
          FieldUtils.findTextIn(unit.unitCode, searchText, this.searchState.matchCase, this.searchState.matchWholeWord) ||
          FieldUtils.findTextIn(unit.aliasCodes, searchText, this.searchState.matchCase, this.searchState.matchWholeWord)
        )
        this.displayedUnitRows.push(unit);
      });

      this.columnHeadersLogic.rows = this.displayedUnitRows;  
      this.columnHeadersLogic.sortRows();          
    }      
  }
}
