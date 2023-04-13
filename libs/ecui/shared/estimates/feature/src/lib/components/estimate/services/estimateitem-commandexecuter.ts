import {
  SnackbarService,
  UndoRedoStack,
  ViewState,
  ModalAdapter,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  CommandExecuter,
  CommandState,
  ViewInfoKeys,
} from '@hcworkspace/ecui/ui-common';
import {
  ChangeMethod,
  ChangeType,
  FieldPath,
  FieldUtils,
} from '@hcworkspace/ecui/utils-common';

import { ViewRow } from '@hcworkspace/ecui/ui-common';
import {
EstimateItem,
EstimateItemGroupRow,
EstimateItemParentFooter,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { TranslocoService } from '@ngneat/transloco';
import { CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
RepriceDetails,
RepriceEstimateItem,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceEstimateItem';
import { RepriceCostLibraryItem } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceCostLibraryItem';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { RepriceMode } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/reprice-mode';
import { UserAppDataViewModel, UserDataModelValue } from '@hcworkspace/ecui/shared/components';
import { EstimateChangeHelper } from '../helpers/EstimateChangeHelper';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimateItemCommandNames } from "./estimateitem-commandnames";
import { StateService } from '../../../application-services/state.service';
import { ViewInfoLoader } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader';
import { Pass, PassType, PassValue } from "../../../data/pass";

export class EstimateItemCommandExecuter extends CommandExecuter {
    private readonly _modalAdapters: ModalAdapter[];
    private _itemService: CostLibraryItemService;
    private _costTypeService: CosttypeService;
    private _costLibraryFacade: CostLibrariesFacade;
    private userAppData: UserAppDataViewModel = new UserAppDataViewModel();

    constructor(
      public viewState: ViewState,
      public undoRedoStack: UndoRedoStack,
      public snackbarService: SnackbarService,
      public translation: TranslocoService,
      public viewInfoLoader: ViewInfoLoader,
      modalAdapters: ModalAdapter[],
      itemService: CostLibraryItemService,
      costTypeService: CosttypeService,
      costLibraryFacade: CostLibrariesFacade,
      private stateService: StateService
    ) {
      super(
        'estimateItem',
        EstimateItemCommandNames,
      );
      this._modalAdapters = modalAdapters;
      this._itemService = itemService;
      this._costTypeService = costTypeService;
      this._costLibraryFacade = costLibraryFacade;
    }

    public queryEstimateItemExplorer(state: CommandState, arg?: any): boolean {
      const selection = this.viewState.getSelection();
      let canOpen = false;

      if (selection.isSingleRowSelection || selection.isSingleCell) {
        const row = this.viewState.getActiveRow();
        if (ViewRow.isDataItemRow(row) && row.dataItem instanceof EstimateItem && row.dataItem.isNormalItem) {
          canOpen = true;
        }
      }

      if (state) 
        state.isDisabled = !canOpen;
        
      const viewInfo = this.viewState.getViewInfo();
      if (viewInfo.key === ViewInfoKeys.TotalsPage) {
        state.isHidden = !canOpen;
      }

      return canOpen;
    }

    public executeEstimateItemExplorer(arg?: any): boolean {
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

      if (typeof arg !== 'number') 
        arg = -1;

      if (this.queryEstimateItemExplorer(undefined, arg)) {
        const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === 'estimateItemExplorer');
        if (modalAdapter) {
          const row = this.viewState.getActiveRow();
          let estimateItem = row.dataItem as EstimateItem;
          let estimateItemCloned = estimateItem.clone(undefined, true);

          modalAdapter.confirmClicked = (estimateItemEdited) => {
            let calculateTotalsPage = this.processChangedEstimateItem(
              estimateItemEdited,
              estimateItem,
              ChangeMethod.Edit
            );
            modalAdapter.hide();

            if (calculateTotalsPage) {
              vrm.calculateTotalsPage();
            }
          };

          modalAdapter.cancelClicked = (estimateItemEdited) => {
            modalAdapter.hide();
          };

          modalAdapter.init(estimateItemCloned);
          modalAdapter.show();

          return true;
        }
      }

      return false;
    }

    processChangedEstimateItem(
      estimateItemThatWasEdited: EstimateItem,
      estimateItemBeforeEditing: EstimateItem,
      changeMethod: ChangeMethod
    ): boolean {
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

      estimateItemBeforeEditing.ensureUnassignedWbsItems();
      estimateItemThatWasEdited.ensureUnassignedWbsItems();

      // Assemble an UndoableChanges object for this editing session
      const trackableChangeUpdate = estimateItemBeforeEditing.getTrackableChangeUpdate(
        estimateItemThatWasEdited,
        changeMethod
      );
      const fieldNamesFromChangesFrom = vrm.getPropertyPathsFromObject(
        EstimateItem.typeId,
        trackableChangeUpdate.fromValues
      );
      const fieldNamesFromChangesTo = vrm.getPropertyPathsFromObject(EstimateItem.typeId, trackableChangeUpdate.toValues);
      const changedFieldNames = FieldPath.combinePathArrays(fieldNamesFromChangesFrom, fieldNamesFromChangesTo);

      if (changedFieldNames.includes(EstimateItem.nameof("takeoffQuantity"))) {
        const pass = estimateItemThatWasEdited.addEditPass(estimateItemBeforeEditing.takeoffQuantity, estimateItemBeforeEditing.takeoffUnit, estimateItemThatWasEdited.takeoffQuantity, estimateItemThatWasEdited.takeoffUnit);
        const passKey = Pass.composePassNumberFieldName(pass.passNumber);
        
        trackableChangeUpdate.toValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: pass };
      }

      const calculateTotalsPage = vrm.estimateItemFieldChangesEffectTotalsPage(
        estimateItemThatWasEdited,
        changedFieldNames
      );

      estimateItemThatWasEdited.clone(estimateItemBeforeEditing, true);

      vrm.estimateDataAccess.updateItem(
        estimateItemBeforeEditing.typeId,
        estimateItemBeforeEditing,
        '',
        trackableChangeUpdate,
        changeMethod
      );
      EstimateChangeHelper.beforeUpdateItem(trackableChangeUpdate, estimateItemBeforeEditing);

      // DEV: Do this after updateItem because ECH.beforeUpdateItem may delete wbsItemsByCode, making posted TCU w/ empty from/toValues
      //Do not add history entry if both from and to values are empty
      if (changedFieldNames.length && trackableChangeUpdate && (Object.keys(trackableChangeUpdate.fromValues).length !== 0
        || Object.keys(trackableChangeUpdate.toValues).length !== 0)) {
        this.undoRedoStack.addChange(trackableChangeUpdate, vrm.uiContext);
        vrm.trackableChangeHappened(trackableChangeUpdate);
      }

      return calculateTotalsPage;
    }

    public queryRepriceEstimateItem(state: CommandState, arg?: any): boolean {
      let canReprice = false;
      const selection = this.viewState.getSelection();
      if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        if (selection.isSingleRowSelection) {
          canReprice =
            rows.filter(
              (row) =>
                !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
            ).length > 0;
        } else {
          let selectedGroupRow = rows.filter((row) => row.dataItem instanceof EstimateItemGroupRow).length > 0;

          if (selectedGroupRow) {
            canReprice = false;
          } else {
            canReprice = true;
          }
        }
      }

      if (state) 
        state.isDisabled = !canReprice;

        const viewInfo = this.viewState.getViewInfo();
        if (viewInfo.key === ViewInfoKeys.TotalsPage) {
          state.isHidden = canReprice;
          canReprice = false;
        }

      return canReprice;
    }

    public executeRepriceEstimateItem(arg?: any): boolean {
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
      let estimateItemsForRepricing: EstimateItem[] = [];
      let estimateItemsBeingRepriced: EstimateItem[] = [];
      let data: { repriceMode: RepriceMode, selectedFields: string[] } = { repriceMode: RepriceMode.RepiceEstimateItemsFromCLItems, selectedFields: [] };
      if (typeof arg !== 'number') 
        arg = -1;

      if (this.queryRepriceEstimateItem(undefined, arg)) {
        const modalAdapter = this._modalAdapters?.firstOrDefault((mw) => mw.id === 'repriceModal');
        const selectetdRows = this.viewState.getSelectedRows();
        let calculateTotalsPage = false;
        for (let ix = 0; ix < selectetdRows.length; ix++) {
          let rowData = selectetdRows[ix].dataItem as EstimateItem;
          estimateItemsForRepricing.push(rowData);
          estimateItemsBeingRepriced.push(rowData.clone(undefined, true));
        }

        modalAdapter.confirmClicked = (event: { repriceDetails: RepriceDetails }) => {
          try {
            data.selectedFields = event.repriceDetails.fieldNames;
            event.repriceDetails.estimateItems = estimateItemsForRepricing;
            this.setUserAppData(event.repriceDetails.fieldNames);

            const repriceEstimateItem = new RepriceEstimateItem(this._itemService,this._costLibraryFacade, this._modalAdapters, this.translation);
            repriceEstimateItem.applyRepicing(event.repriceDetails).subscribe((result) => {
              if (result) {
                result.repricedItemIds.forEach((repricedItemId) => {
                  let estimateItem = result.estimateItems.firstOrDefault((x) => x.id === repricedItemId);
                  if (estimateItem) {
                    const estimateItemsBeingEdited = estimateItemsBeingRepriced.firstOrDefault(
                      (x) => x.id === estimateItem.id
                    );
                    let calculateTotalsPageOne = this.processChangedEstimateItem(
                      estimateItem,
                      estimateItemsBeingEdited,
                      ChangeMethod.Reprice
                    );
                    if (calculateTotalsPageOne) 
                      calculateTotalsPage = true;
                  }
                });

                vrm.estimateDataAccess.batchUpdateBegin();
                this.undoRedoStack.startBlock(vrm.uiContext, ChangeType.Update, ChangeMethod.Reprice);
                const message = this.translation.translate<string>('estimates.snackbar.estimateItemsUpdated', {
                  changedCount: result.repricedItemIds.length,
                  selectedCount: result.selectedItemIds.length,
                });

                this.showSnackBar(event.repriceDetails.toShowSnackBar, message);
              }
            });
          } finally {
            this.undoRedoStack.endBlock();
            vrm.estimateDataAccess.batchUpdateEnd();
          }

          modalAdapter.hide();

          if (calculateTotalsPage)
            vrm.calculateTotalsPage();
        };

        modalAdapter.cancelClicked = (estimateItemsForRepricing) => {
          modalAdapter.hide();
        };

        modalAdapter.init(this.getUserAppData(data));
        modalAdapter.show();
        return true;
      }
      return false;
    }

    public queryRepriceCostLibraryItem(state: CommandState, arg?: any): boolean {
      let canReprice = false;
      const selection = this.viewState.getSelection();
      if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        if (selection.isSingleRowSelection) {
          canReprice =
            rows.filter(
              (row) =>
                !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
            ).length > 0;
        } else {
          let selectedGroupRow = rows.filter((row) => row.dataItem instanceof EstimateItemGroupRow).length > 0;

          if (selectedGroupRow) {
            canReprice = false;
          } else {
            canReprice = true;
          }
        }
      }

      if (state) 
        state.isDisabled = !canReprice;

        const viewInfo = this.viewState.getViewInfo();
        if (viewInfo.key === ViewInfoKeys.TotalsPage) {
          state.isHidden = canReprice;
        }

      return canReprice;
    }

    public executeRepriceCostLibraryItem(arg?: any): boolean {
      //const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
      let estimateItemsForRepricing: EstimateItem[] = [];
      let estimateItemsBeingRepriced: EstimateItem[] = [];
      let data: { repriceMode: RepriceMode, selectedFields: string[] } = { repriceMode: RepriceMode.RepiceCLItemsFromEstimateItems, selectedFields: [] };
      if (typeof arg !== 'number')
        arg = -1;

      if (this.queryRepriceCostLibraryItem(undefined, arg)) {
        const modalAdapter = this._modalAdapters?.firstOrDefault((mw) => mw.id === 'repriceModal');
        const selectetdRows = this.viewState.getSelectedRows();
        // let calculateTotalsPage = false;
        for (let ix = 0; ix < selectetdRows.length; ix++) {
          let rowData = selectetdRows[ix].dataItem as EstimateItem;
          estimateItemsForRepricing.push(rowData);
          estimateItemsBeingRepriced.push(rowData.clone(undefined, true));
        }

        modalAdapter.confirmClicked = (event: { repriceDetails: RepriceDetails }) => {
          try {
            data.selectedFields = event.repriceDetails.fieldNames;
            event.repriceDetails.estimateItems = estimateItemsForRepricing;
            this.setUserAppData(event.repriceDetails.fieldNames);

            const repriceCostLibraryItem = new RepriceCostLibraryItem(this._itemService, this._costTypeService,this._costLibraryFacade, this._modalAdapters, this.translation);
            //repriceCostLibraryItem.applyCLItemsRepricing(event.repriceEstimateItemDetails);
            repriceCostLibraryItem.getRepricedCLItemsObservable$.subscribe((result) => {
              const message = this.translation.translate<string>('estimates.snackbar.costLibraryItemsUpdated', {
                changedCount: result.repricedItemIds.length,
                selectedCount: result.selectedItemIds.length,
              });

              if (result.costTypesToAdd){
                this._itemService.updateItemsByIds(result.costTypesToAdd).subscribe(costTypes => {
                  this.costLibraryItemUpdate(event.repriceDetails.toShowSnackBar , message,result.itemsToUpdate);
                });
              } else {
                this.costLibraryItemUpdate(event.repriceDetails.toShowSnackBar , message,result.itemsToUpdate);
              }
            });
            
            repriceCostLibraryItem.repriceCostLibraryItem(event.repriceDetails);
          } finally {
          }

          modalAdapter.hide();
          // if (calculateTotalsPage) vrm.calculateTotalsPage();
        };

        modalAdapter.cancelClicked = (estimateItemsForRepricing) => {
          modalAdapter.hide();
        };

        modalAdapter.init(this.getUserAppData(data));
        modalAdapter.show();
        return true;
      }
      return false;
    }

    private showSnackBar(toShowSnackBar: boolean, message: string) {
      if (toShowSnackBar && this.snackbarService) {
        this.snackbarService.show('twineworkspace-estimates', SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
      }
    }

    private costLibraryItemUpdate(toShowSnackBar: boolean, message: string, itemsToUpdate: any){
      if (itemsToUpdate) {
        this._itemService.updateItemsByIds(itemsToUpdate).subscribe((items) => {
          this.showSnackBar(toShowSnackBar, message);
        });
      } else {
        this.showSnackBar(toShowSnackBar, message);
      }
    }
    setUserAppData(fieldNames: string[]) {
      let repriceEstimateItemsSelections = fieldNames;
      this.viewInfoLoader.saveRepriceEstimateItemsSelections(repriceEstimateItemsSelections);
    }

    getUserAppData(data: { repriceMode: RepriceMode, selectedFields: string[] }) {
      this.stateService.userSettings$.subscribe((userAppDataDto) => {
        if (userAppDataDto) {
          this.userAppData.loadFromDto(userAppDataDto);
          if (this.userAppData.value?.settings?.Views?.repriceEstimateItemsSelections) {
            data.selectedFields = this.userAppData.value.settings.Views.repriceEstimateItemsSelections;
          }
        }
      });

      return data;
    }
}
