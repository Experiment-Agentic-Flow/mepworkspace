import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { CostType as CostTypeVM } from '../../models/viewmodel/costtype';
import 'rxjs/add/operator/map';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { EditingCostTypeRow } from '../../components/cost-types/cost-type-row/editing-cost-type-row';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-costtypetable',
  templateUrl: './cost-type.component.html',
  styleUrls: ['./cost-type.component.scss']
})
export class CostTypeTableComponent implements OnInit, OnDestroy {
  readonly breadcrumbItems: [string, string][] = [];
  allCostTypes: EditingCostTypeRow[] = [];
  private unsubscribe = new Subject<void>();
  recentModifiedDate: Date;
  getElementText = this.translation.translate;
  costTypes$ = null;
  costTypesLoaded: boolean = false;
  dateModified: Date;
  isSidePanel = false;
  showSettingsPanel = false;

  duplicatedCostTypeId: string;
  loadDataOnlyForTheFirstTime: Subscription;
  disableRowsExceptEditRow(costType: CostTypeVM) {
    return this.allCostTypes.any(ct => ct.costType.id !== costType.id);
  }

  @ViewChild('costTypeSettingsPanel', { static: false }) costTypeSettingsPanel: SidePanelComponent;
  @ViewChild('costTypeCantDeleteModal', { static: false }) costTypeCantDeleteModal: BsSimpleModalComponent;

  constructor(
    private router: Router,
    public costtypefacade: CosttypesFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService) {
    this.dateModified = new Date();
    this.recentModifiedDate = new Date();
  }

  ngOnInit() {
    this.loadDataOnlyForTheFirstTime = this.costtypefacade.allCosttypes$.subscribe(allCostTypes => {
      this.setUpCostTypes([...allCostTypes]);
      this.allCostTypes = [...this.allCostTypes];
      if (allCostTypes && allCostTypes.length > 0) {
        this.loadDataOnlyForTheFirstTime.unsubscribe();
      }
    });

    this.costtypefacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe(created => {
      if (created) {
        let draftRecord = this.allCostTypes.find(x => x.isNewCostType);
        if (draftRecord) {
          this.allCostTypes.remove(draftRecord);
          let createdRecord = this.setUpCostTypeItem(created);
          this.allCostTypes = [...this.allCostTypes, createdRecord];
        }
      }
    });

    this.costtypefacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(updated => {
      if (updated) {
        let existingData = this.allCostTypes.findIndex(x => x.costType.id === updated.id);
        if (existingData >= 0) {
          let updatedRecord = this.setUpCostTypeItem(updated);
          this.allCostTypes[existingData] = updatedRecord;
          this.allCostTypes = [...this.allCostTypes];
        }
      }
    });

    this.costtypefacade.createdId$.pipe(takeUntil(this.unsubscribe)).subscribe(createdId => {
      if (createdId) {
        let costType = this.allCostTypes.find(costType => costType.costType.id === createdId);
        let localizationMessage = this.translation.translate('costTypes.addSuccess');
        if (costType) {
          this.showSnackbar(localizationMessage, SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);
        }
      }
      this.costtypefacade.clearCreatedCostType();
    });

    this.costtypefacade.getDuplicatedCostType$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      if (result) {
        this.duplicatedCostTypeId = result.id;
        let duplicatedRecord = this.setUpCostTypeItem(result);
        this.allCostTypes = [...this.allCostTypes, duplicatedRecord];
        let costType = this.allCostTypes.find(ct => ct.costType.id === this.duplicatedCostTypeId);
        if (costType) {
          setTimeout(() => {
            if (costType.nameInput && costType.nameInput.input) {
              var element = costType.nameInput.input.nativeElement;
            }
            if (element) {
              element.focus();
            }
          }, 0);
        }
        this.costtypefacade.clearDuplicatedCostType();
      }
    });

    this.costtypefacade.deletedCostType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        let costType = this.allCostTypes.find(costType => costType.costType.id === id);
        if (costType) {
          costType.pendingDelete = false;
          let localizationMessage = this.translation.translate('costTypes.deleteSuccess');
          this.showSnackbar(
            localizationMessage,
            SnackbarEntryMessageType.Success,
            SnackbarEntryActionType.Undo,
            costType,
            this.onUndoDelete.bind(this)
          );
          this.allCostTypes.remove(costType);
          this.allCostTypes = [...this.allCostTypes];
        }
        this.costtypefacade.clearDeletedCostType();
      }
    });

    this.costtypefacade.restoredCostType$.pipe(takeUntil(this.unsubscribe)).subscribe(restored => {
      if (restored) {
        let restoredRecord = this.setUpCostTypeItem(restored);
        this.allCostTypes = [...this.allCostTypes, restoredRecord];
        let costType = this.allCostTypes.find(costType => costType.costType.id === restored.id);
        if (costType && !costType.costType.isDeleted) {
          costType.pendingRestore = false;
          costType.applyVMChanges(true);
        }
        this.costtypefacade.clearRestoredCostType();
      }
    });

    this.costtypefacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded: boolean) => {
      if (loaded) {
        this.costTypesLoaded = true;
      }
    });

    this.costtypefacade.loadAllCostTypes();
    this.setBreadcrumbs();

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.setBreadcrumbs();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.setBreadcrumbs();
      });
  }

  ngOnDestroy(): void {
    this.costtypefacade.clearCostType();
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this._snackbarService.clearEntry();
  }

  get hasCostTypeError(): boolean {
    return this.allCostTypes.any(
      costType =>
        costType.pendingRestore ||
        (!costType.costType.isDeleted &&
          (costType.isNewCostType || costType.costTypeHasError || costType.pendingDelete))
    );
  }

  addCostType() {
    if (!this.hasCostTypeError) {
      var costType = new CostTypeVM();
      costType.name = '';

      let costTypeRow = EditingCostTypeRow.fromCostTypeVM(costType);
      this.allCostTypes = [...this.allCostTypes, costTypeRow];

      setTimeout(() => {
        if (costTypeRow.nameInput && costTypeRow.nameInput && costTypeRow.nameInput.input.nativeElement) {
          costTypeRow.nameInput.input.nativeElement.focus();
        }

        let divCostTypeRow = costTypeRow.divCostTypeRow;
        if (divCostTypeRow) {
          divCostTypeRow.scrollIntoView();
        }
      }, 0);
    }
  }

  setBreadcrumbs() {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push([this.translation.translate('costTypes.breadcrumbTitle'), '/libraries/cost']);
    this.breadcrumbItems.push([this.translation.translate('costTypes.breadcrumbTableName'), '']);
  }

  setUpCostTypes(costTypes: CostTypeDto[]) {
    if (costTypes && costTypes.length > 0) {
      if (this.allCostTypes != null && this.allCostTypes.length > 0) {
        let deletedCostTypes: EditingCostTypeRow[] = [];
        this.allCostTypes
          .filter(ec => !ec.isNewCostType)
          .forEach(ec => {
            let costType = costTypes.find(ct => ct.id === ec.costType.id);
            if (costType) {
              ec.costType.loadFromDto(costType);
              if (!ec.costTypeHasError) {
                ec.applyVMChanges();
              }
              costTypes.remove(costType);
            } else {
              deletedCostTypes.push(ec);
            }
          });

        if (costTypes.length > 0) {
          costTypes.forEach(u => {
            let costType = this.allCostTypes.find(
              ec => ec.name === u.name && ec.isNewCostType && ec.costType.isDeleted !== true
            );
            if (costType) {
              costType.isCreateSave = false;
              costType.costType.loadFromDto(u);
              if (!costType.costTypeHasError) {
                costType.applyVMChanges();
              }
            } else {
              let costTypeVM = new CostTypeVM();
              costTypeVM.loadFromDto(u);
              this.allCostTypes.push(EditingCostTypeRow.fromCostTypeVM(costTypeVM));
            }
          });
        }

        if (deletedCostTypes.length > 0) {
          deletedCostTypes.forEach(costType => {
            this.allCostTypes.remove(costType);
          });
        }
      } else {
        this.allCostTypes = costTypes.map(result => {
          let costTypeVM = new CostTypeVM();
          costTypeVM.loadFromDto(result);
          return EditingCostTypeRow.fromCostTypeVM(costTypeVM);;
        });
      }
    } else {
      this.allCostTypes = [];
    }
  }

  setUpCostTypeItem(costType: CostTypeDto): EditingCostTypeRow {
    if (costType) {
      let costTypeVM = new CostTypeVM();
      costTypeVM.loadFromDto(costType);
      return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
    }
    else {
      return null;
    }
  }

  onUndoDelete(data: EditingCostTypeRow) {
    if (data) {
      this.costtypefacade.restoreCostType(data.costType.id);
    }
  }

  // Snackbar stuff
  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('cost-types', messageType, message, actionType, data => action(data), data);
    } else {
      this._snackbarService.show('cost-types', messageType, message, actionType);
    }
  }


  onNewRowDelete(costType: EditingCostTypeRow) {
    this.allCostTypes.remove(costType);
    this.allCostTypes = [...this.allCostTypes];
  }

  get snackBarIsOpen(): boolean {
    return (
      this._snackbarService.entry != undefined &&
      this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
    );
  }
}
