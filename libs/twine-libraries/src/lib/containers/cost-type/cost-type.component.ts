import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { CostTypeVM } from '../../../../../../apps/twineui/src/app/viewModel/costtype';
import 'rxjs/add/operator/map';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';
import { BaseModalData } from '../../common/modals/bs-base-modal';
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

  disableRowsExceptEditRow(costType: CostTypeVM) {
    return this.allCostTypes.any(ct => ct.costType.id !== costType.id);
  }

  @ViewChild('costTypeSettingsPanel', { static: false }) costTypeSettingsPanel: SidePanelComponent;
  @ViewChild('costTypeCantDeleteModal', { static: false }) costTypeCantDeleteModal: BsSimpleModalComponent;

  constructor(
    private router: Router,
    public costtypefacade: CosttypesFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {
    this.dateModified = new Date();
    this.recentModifiedDate = new Date();
  }

  ngOnInit() {
    this.costtypefacade.allCosttypes$.pipe(takeUntil(this.unsubscribe)).subscribe(allCostTypes => {
      this.setUpCostTypes([...allCostTypes]);
      this.allCostTypes = [...this.allCostTypes];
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

    this.costtypefacade.duplicatedCostTypeId$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      if (result) {
        this.duplicatedCostTypeId = result;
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
        }

        this.costtypefacade.clearDeletedCostType();
      }
    });

    this.costtypefacade.restoredCostType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        let costType = this.allCostTypes.find(costType => costType.costType.id === id);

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
          let ec = EditingCostTypeRow.fromCostTypeVM(costTypeVM);
          return ec;
        });
      }
    } else {
      this.allCostTypes = [];
    }
  }

  onUndoDelete(data: EditingCostTypeRow) {
    if (data) {
      let costType = this.allCostTypes.find(costType => costType.costType.id === data.costType.id);
      costType.pendingRestore = true;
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

  //uncomment it when escape new row in scope
  // escapeNewRow(costType: CostTypeVM) {
  //   let data = this.allCostTypes && this.allCostTypes.any(r => r.costType.id == undefined);
  //   if (data) {
  //     costType.pendingDelete = false;
  //     // this.allCostTypes.remove(costType);
  //     costType.isDeleted = true;
  //   }
  // }

  navigateToLibrariesPage() {
    this.router.navigate(['/libraries/cost']);
  }

  onTabKey(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToLibrariesPage();
    }
  }

  private _keyCantUpdateModal: string = '#cantUpdateModal';

  // uncomment it when settings panel in scope
  // openSettings() {
  //   if (this.costTypeSettingsPanel) {
  //     this.showSettingsPanel = true;
  //     this.costTypeSettingsPanel.show();
  //   }
  // }

  // onCloseSettings() {
  //   this.showSettingsPanel = false;
  // }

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
