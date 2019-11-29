import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CosttypesFacade, CostCenter, CosttypesettingsFacade } from '@hcworkspace/twine-persist';
import { CostTypeVM, EditingCostTypeRow } from '../../../../../../apps/twineui/src/app/viewModel/costtype';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../common/BaseDropdown';
import { MoreKeys } from '../../common/MoreMenuComponent';
import 'rxjs/add/operator/map'
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../common/snackbar/SnackbarEntry';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import * as $ from 'jquery';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';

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
  getElementText = LocalizationManager.getElementText;
  costTypes$ = null;
  dateModified: Date;
  isSidePanel = false;
  showSettingsPanel = false;



  duplicatedCostTypeId: string;

  disableRowsExceptEditRow(costType: CostTypeVM) {
    if (costType.isInEditState) return false;

    return this.allCostTypes.any(ct => ct.costType.isInEditState && ct.costType.id !== costType.id)
  }

  @ViewChild('costTypeSettingsPanel', { static: false }) costTypeSettingsPanel: SidePanelComponent;
  @ViewChild('costTypeCantDeleteModal', { static: true }) costTypeCantDeleteModal: BsSimpleModalComponent;

  constructor(private router: Router, public costtypefacade: CosttypesFacade, public costtypeSettingsFacade: CosttypesettingsFacade,
    private readonly _snackbarService: SnackbarService) {
    this.dateModified = new Date();
    this.recentModifiedDate = new Date();
  }

  ngOnInit() {
    // this.costtypefacade.allCosttypes$.pipe(takeUntil(this.unsubscribe)).subscribe(allCostTypes => {
    //   let allCostTypes = allCostTypes.map(dto => {
    //     // Exclude deleted ones
    //     if (!dto.isDeleted) {
    //       let costType = new CostTypeVM();
    //       costType.loadFromDto(dto);
    //       return costType;
    //     }
    //   });

    //   this.costtypefacade.allCosttypes$.pipe(takeUntil(this.unsubscribe)).subscribe(allCostTypes => {
    //     if (allCostTypes) {
    //       this.unitSystems = allSystems.map(dto => {
    //         const unitSystem = new UnitSystemVM();
    //         unitSystem.loadFromDto(dto);
    //         return unitSystem;
    //       });
    //     }
    //   });


    //   this.costtypefacade.duplicatedCostTypeId$.subscribe(result => {
    //     this.duplicatedCostTypeId = result;
    //     this.focusHelper.requestFocusOnId("costcategory-name-" + this.duplicatedCostTypeId);
    //   });
    // });

    this.costTypes$ = this.costtypefacade.allCosttypes$;
    this.costtypefacade.loadAllCostTypes();

    this.setBreadcrumbs();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  get hasCostTypeError(): boolean {
    return this.allCostTypes.any(
      costType => !costType.costType.isDeleted && (costType.isNewCostType || costType.costTypeHasError || costType.pendingDelete || costType.pendingRestore)
    );
  }

  addCostType() {
    if (!this.hasCostTypeError) {
      var costType = new CostTypeVM();
      costType.name = "";

      let costTypeRow = EditingCostTypeRow.fromCostTypeVM(costType, this.allCostTypes.map(e => e.costType));
      this.allCostTypes = [...this.allCostTypes, costTypeRow];

      setTimeout(() => {
        if (costTypeRow.nameInput) {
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
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Cost_Types'), '/libraries/cost']);
    this.breadcrumbItems.push([LocalizationManager.getElementText('Cost_Types_List'), '']);
  }


  setUpCostTypes(costTypes: CostTypeDto[]) {
    if (costTypes && costTypes.length > 0) {
      if (this.allCostTypes != null && this.allCostTypes.length > 0) {
        let deletedCostTypes: EditingCostTypeRow[] = [];
        this.allCostTypes.filter(ec => !ec.isNewCostType).forEach(ec => {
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
            let costType = this.allCostTypes.find(ec => ec.nameText === u.name && ec.isNewCostType && ec.costType.isDeleted !== true);
            if (costType) {
              costType.isCreateSave = false;
              setTimeout(() => {
                if (costType.lastFocusElement && costType.divCostTypeRow.contains(costType.lastFocusElement)) {
                  costType.lastFocusElement.focus();
                } else {
                  costType.isRowSelected = true;
                  setTimeout(() => {
                    costType.nameInput.input.nativeElement.focus();
                  }, 0);
                }
              }, 0);
              costType.costType.loadFromDto(u);
              if (!costType.costTypeHasError) {
                costType.applyVMChanges();
              }
            } else {
              let costTypeVM = new CostTypeVM();
              costTypeVM.loadFromDto(u);
              this.allCostTypes.push(EditingCostTypeRow.fromCostTypeVM(costTypeVM, costTypes));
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
          let ec = EditingCostTypeRow.fromCostTypeVM(costTypeVM, costTypes);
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
      costType.costType.isDeleted = false;
      costType.pendingRestore = true;
      //TODO:
      // this.costtypefacade.restoreCostType(data);
    }
  }

  // Snackbar stuff
  showSnackbar(message: string, messageArgs: string[], messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType, data?: any, action?: any) {
    let localizationMessage = LocalizationManager.getElementText(message, messageArgs);
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show("cost-types", messageType, localizationMessage, actionType, data => action(data), data);
    } else {
      this._snackbarService.show("cost-types", messageType, localizationMessage, actionType);
    }
  }

  showCantDeleteModal() {
    if (this.costTypeCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = LocalizationManager.getElementText('CostTypesComponent_CantDeleteUnit');
      data.paragraphs = [LocalizationManager.getElementText('CostTypesComponent_CantDeleteUnit_Paragraph')];

      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.costTypeCantDeleteModal.init(data);
      this.costTypeCantDeleteModal.show();
    }
  }

  costTypeCantDeleteOkClick() {
    let costType = this.allCostTypes.find(ac => ac.costTypeHasError);

    if (costType) {
      costType.setFocusOnErrorElement();
    }
  }


  costTypeUpdated(costType: CostTypeVM) {
    this.recentModifiedDate = costType.lastModified;
    // this.costTypeData.forEach(costData => {
    //   if (costData.id === _costTypes.id) {
    //     costData = _costTypes;
    // }
    // });
  }

  costTypeAdded(id: string) {
    // TODO: Snack Bar.
  }
  moreClicked(key: string, costType: CostTypeVM) {
    if (key == 'delete') {
      this.deleteCostType(costType);
    }
    if (key == 'duplicate') {
      this.duplicateCostType(costType);
    }
  }

  private costTypeDeleted(costType: CostTypeVM) {

    costType.pendingDelete = false;
    // this.allCostTypes.remove(costType);
    costType.isDeleted = true;
    if(costType.id !== undefined){
    this.showSnackbar("CostTypeTableComponent_CostTypeDeleted", [costType.code], SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo, costType, this.onUndoDelete.bind(this));
    }
  }

  duplicateCostType(costType: CostTypeVM) {

    if (costType.isInEditState)
      return;

    // prevent duplicating while a duplicate already in progress
    if (costType.pendingDuplicate || costType.pendingDelete) {
      console.log("skipped duplicating costtype: " + costType.name);
      return;
    }
    console.log("begin duplicating costtype: " + costType.name);
    let data = this.allCostTypes.any(i => i.costType.id === costType.id);
    console.log("success duplicating: " + costType.name);
    if (data) {
      costType.pendingDuplicate = false;
      this.costtypefacade.duplicateCostType(costType);
    }
  }

  public deleteCostType(costType: CostTypeVM) {
    if (costType.pendingDelete) {
      console.log("skipped deleting costtype: " + costType.name);
      return;
    }
    if (costType.isInEditState) {
      costType.pendingDelete = true;
      this.costTypeDeleted(costType);
      return;
    }
    const id = Object.throwIfUndefined(costType.id);
    costType.pendingDelete = true;

    for (let i = 0; i < this.allCostTypes.length; i++) {
      if (id === this.allCostTypes[i].costType.id) {
        costType.pendingDelete = false;
        // costType = this.allCostTypes[i];
        console.log(costType);
        this.costtypefacade.deleteCostType(id);
        this.costTypeDeleted(costType);
      }
    }
  }

  escapeNewRow(costType: CostTypeVM) {
    let data = this.allCostTypes && this.allCostTypes.any(r => r.costType.id == undefined);
    if (data) {
      costType.pendingDelete = false;
      // this.allCostTypes.remove(costType);
      costType.isDeleted = true;
    }
  }

  navigateToLibrariesPage() {
    this.router.navigate(['/libraries/cost']);
  }

  onTabKey(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateToLibrariesPage();
    }
  }

  private _keyCantUpdateModal: string = '#cantUpdateModal';

  closePopup() {
    $(this._keyCantUpdateModal).hide();
  }

  openSettings() {
    if (this.costTypeSettingsPanel) {
      this.showSettingsPanel = true;
      this.costTypeSettingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettingsPanel = false;
  }

  onNewRowDelete(costType: EditingCostTypeRow) {
    this.allCostTypes.remove(costType);
    this.allCostTypes = [...this.allCostTypes];
  }

  get snackBarIsOpen(): boolean {
    return this._snackbarService.entry != undefined;
  }
}
