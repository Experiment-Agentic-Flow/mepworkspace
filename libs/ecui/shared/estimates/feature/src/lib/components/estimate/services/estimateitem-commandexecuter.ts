import {
  SnackbarService,
  ViewState,
  ModalAdapter,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  CommandRouter,
  CommandExecuter,
  CommandState,
  SpreadsheetRowCellCommandNames,
  ViewInfoKeys,
  ViewTableRowsChangedReason,
} from '@hcworkspace/ecui/ui-common';
import {
  FieldPath,
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeMethod,
  ChangeType,
} from '@hcworkspace/ecui/utils-common-model';

import { ViewRow } from '@hcworkspace/ecui/ui-common';
import {
EstimateItem,
EstimateItemGroupRow,
EstimateItemParentFooter,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { TranslocoService } from '@ngneat/transloco';
import { CostCategory, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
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
import { Pass } from "../../../data/pass";
import { WbsChooser } from '../helpers/WbsChooser';
import { CostItem } from '../../../data/CostItem';
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { UserAppSettingsReprice } from '@hcworkspace/ecui/shared/components';
import { WbsItem } from '../../../data/wbs-hierarchy-type-item';

export class EstimateItemCommandExecuter extends CommandExecuter {
    private readonly _modalAdapters: ModalAdapter[];
    private _itemService: CostLibraryItemService;
    private _costTypeService: CosttypeService;
    private _costLibraryFacade: CostLibrariesFacade;
    private userAppData: UserAppDataViewModel = new UserAppDataViewModel();

    constructor(
      public commandRouter: CommandRouter,      
      public viewState: ViewState,
      public undoRedoStack: UndoRedoStack,
      public snackbarService: SnackbarService,
      public translation: TranslocoService,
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


      this.stateService.userSettings$.subscribe(userAppDataDto => {
        this.userAppData.loadFromDto(userAppDataDto);
        this.userAppDataLoaded(this.userAppData);
      });      
    }

    userAppDataLoaded(userAppData: UserAppDataViewModel) {
      let  appDataValue = userAppData.value as UserDataModelValue;
      if (!appDataValue) {
          userAppData.value = { };
      }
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
      if (viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems) {
        state.isHidden = !canOpen;
      }

      return canOpen;
    }

    public executeEstimateItemExplorer(arg?: any): boolean {
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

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
        if (viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems) {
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
        if (viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems) {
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
      if (!this.userAppData.value) {
        this.userAppData.value = {};
      }

      const appDataValue = this.userAppData.value as UserDataModelValue;
      
      if (!appDataValue.reprice) {
          appDataValue.reprice = {} as UserAppSettingsReprice;
      }
      
      appDataValue.reprice.selectedEstimateItemFieldNames = fieldNames ?? [];
      this.stateService.saveUserSettings(this.userAppData);
    }

    getUserAppData(data: { repriceMode: RepriceMode, selectedFields: string[] }) {
      this.stateService.userSettings$.subscribe((userAppDataDto) => {
        if (userAppDataDto) {
          this.userAppData.loadFromDto(userAppDataDto);
          let appDataValue = (this.userAppData.value ?? {}) as UserDataModelValue;
          data.selectedFields = appDataValue.reprice?.selectedEstimateItemFieldNames ?? [];
        }
      });

      return data;
    }


  //callbacks from choose box
  private isChoosable(item: object, fieldName: string): { isChoosableColumn: boolean; canOpenChooser: boolean; isReadOnly: boolean } {
    const obj = { isChoosableColumn: false, canOpenChooser: false, isReadOnly: false };

    if (item instanceof EstimateItem) {
      const wifn = item.getWbsItemAndFieldName(fieldName);
      if (wifn) {
        obj.isChoosableColumn = true;
        obj.canOpenChooser = wifn.wbsItem != undefined && !(item instanceof EstimateItemParentFooter);
        obj.isReadOnly = item.fieldChangeAllowed(fieldName, ChangeMethod.SelectFromList);
      } else if (EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("code")) || EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqCrewName"))) {
        const cit = item.getCostItemAndTypeFromFieldName(fieldName);
        const costCategory = cit?.costType?.costCategory;

        if (costCategory == CostCategory.Labor || costCategory == CostCategory.Equipment) {
          obj.isChoosableColumn = true;
          obj.canOpenChooser = true;
          obj.isReadOnly = false;
        }
      }
    }

  return obj;
  }

  //=============================================================================
  // queryChooseBox: Query handler for ChooseBox
  //=============================================================================
  public queryChooseBox(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleCell) {
      const rowAndCol = this.viewState.getFocusCellData();      
      if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
        const estimateItem = rowAndCol.row.dataItem as EstimateItem;
        if (estimateItem instanceof EstimateItem && rowAndCol.row.dataItem.isNormalItem) {
          const columnInfo = rowAndCol.columnInfo;
          const isCostCodeField = EstimateItem.isCostItemFieldName(columnInfo.fieldName, FieldPath.nameof<CostItem>("code"));
          const isCostCodeByNameField = EstimateItem.isCostItemFieldName(columnInfo.fieldName, FieldPath.nameof<CostItem>("labEqCrewName"));

          if ( ! (isCostCodeField || isCostCodeByNameField)) {
            if (this.isChoosable && this.isChoosable(estimateItem, columnInfo.fieldName).canOpenChooser) {
              canOpen = true;
            }
          }
        }
      }
    }

    if (state) 
      state.isDisabled = !canOpen;

    return canOpen;
  }

  //=============================================================================
  // executeChooseBox : Execute handler for ChooseBox
  //=============================================================================
  public executeChooseBox(arg?: any): boolean {
    const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = estimateViewRecManager.estimate;

    if (this.queryChooseBox(undefined)) {
      const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === "chooseBox");
      if (modalAdapter) {
        const rowAndCol = this.viewState.getFocusCellData();      
        if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
          const wbsChooser = new WbsChooser(this.translation, estimateViewRecManager);          
          const estimateItem = rowAndCol.row.dataItem as EstimateItem;
          
          wbsChooser.estimate = estimate;
          if (estimateItem instanceof EstimateItem && rowAndCol.row.dataItem.isNormalItem) {
            const columnInfo = rowAndCol.columnInfo;
            const chooseBoxData = wbsChooser.getChooseBoxData(estimateItem, columnInfo.fieldName, undefined);

            modalAdapter.confirmClicked = (value) => {
              wbsChooser.chooseBoxAccept(chooseBoxData);
              estimate.updateAlternateActivation(undefined);
              estimateViewRecManager.calculateTotalsPage();
              // in case there are items visible whose isActive state has changed
              this.viewState.invalidateGrid();
        
              const viewInfo = this.viewState.getViewInfo();
              if (viewInfo.key !== ViewInfoKeys.Takeoff)
                this.commandRouter.execute(SpreadsheetRowCellCommandNames.Refresh)

              modalAdapter.hide();
            };

            modalAdapter.cancelClicked = (value) => {
              this.viewState.setFocusOnGrid();

              modalAdapter.hide();
            };

            modalAdapter.init({ chooseBoxData: chooseBoxData, chooseBoxSelection: wbsChooser.chooseBoxSelection, chooseBoxAccept: wbsChooser.chooseBoxAccept });
            modalAdapter.show();
          }
        }
        return true;
      }
    }

    return false;
  }


  //=============================================================================
  // queryChooseCrew: Query handler for ChooseCrew
  //=============================================================================
  public queryChooseCrew(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleCell) {
      const rowAndCol = this.viewState.getFocusCellData();

      if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
        const estimateItem = rowAndCol.row.dataItem as EstimateItem;
        if (estimateItem instanceof EstimateItem && rowAndCol.row.dataItem.isNormalItem) {
          const columnInfo = rowAndCol.columnInfo;
          const cifn = estimateItem.getCostItemAndFieldName(columnInfo.fieldName);        
          if (cifn && (cifn.fieldName === FieldPath.nameof<CostItem>("code") || cifn.fieldName === FieldPath.nameof<CostItem>("labEqCrewName"))) {
            canOpen = cifn.costItem?.costType?.costCategory === CostCategory.Labor;
          }
        }
      }
    }

    if (state) 
      state.isDisabled = !canOpen;

    return canOpen;
  }

  //=============================================================================
  // executeChooseCrew: executeChooseCrew :Execute handler for ChooseCrew
  //=============================================================================
  public executeChooseCrew(arg?: any): boolean {
    if (this.queryChooseCrew(undefined)) {
      const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === "chooseCrew");
      if (modalAdapter) {
        const rowAndCol = this.viewState.getFocusCellData();
        const estimateItem = rowAndCol.row.dataItem as EstimateItem;
        const columnInfo = rowAndCol.columnInfo;
        const cit = estimateItem.getCostItemAndTypeFromFieldName(columnInfo.fieldName);
        if (cit) {
          let costItem = cit.costItem;

          modalAdapter.confirmClicked = (result: ChooseCrewResult) => {
            const estimateItemBefore = estimateItem.clone(undefined, true);
            const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;

            if (!costItem) {
              costItem = estimateItem.createCostItem(cit.costType);
            }

            if (costItem) {
              // update the crew and rate and recalc
              if (result.crewCode) {
                costItem.code = result.crewCode;

                // update the labor rate and recalc
                const rateFieldName = EstimateItem.composeCostItemFieldName(costItem, FieldPath.nameof<CostItem>("rate"));
                const oldValue = costItem.rate;
                const newValue = result.rate;
                costItem.rate = newValue;
                estimateItem.recalcOnFieldChange(rateFieldName, oldValue, newValue);
              } else {
                //blank out the crew code, but leave the existing rate
                costItem.code = "";
              }

              costItem.labEqDatabaseId = result.databaseId;
              costItem.labEqRateTableName = result.rateTableName;
              costItem.labEqRateTableColumnName = result.rateTableColumnName;

              // create history and save changes
              const calculateTotalsPage = this.processChangedEstimateItem(
                estimateItem,
                estimateItemBefore,
                ChangeMethod.Edit
              );

              if (calculateTotalsPage) {
                estimateViewRecManager.calculateTotalsPage();
              }           
            }

            modalAdapter.hide();
          };

          modalAdapter.cancelClicked = (value) => {
            this.viewState.setFocusOnGrid();

            modalAdapter.hide();
          };

          modalAdapter.init(costItem ?? { code: "", labEqDatabaseId: "", labEqRateTableName: "", labEqRateTableColumnName: ""});
          modalAdapter.show();

          return true;
        }
      }
    }

    return false;
  }


  getFocusCellEstimateItemAndWbsItem(): {estimateItem: EstimateItem, wbsItem: WbsItem} | undefined {
    const rowAndCol = this.viewState.getFocusCellData();
    if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
      const estimateItem = rowAndCol.row.dataItem as EstimateItem;
      if (estimateItem instanceof EstimateItem && ! (estimateItem instanceof EstimateItemParentFooter)) {
        const wifn = estimateItem.getWbsItemAndFieldName(rowAndCol.columnInfo.fieldName);
        if (wifn?.wbsItem?.wbsType) {
          const wbsHierarchy = wifn.wbsItem.wbsType.wbsHierarchy;
          const wbsTypeLowest = wbsHierarchy.wbsTypes[wbsHierarchy.wbsTypes.length-1];
          if (wbsTypeLowest) {
            const bottomWbsItem = estimateItem.wbsItemsByCode[wbsTypeLowest.code];
            return {estimateItem: estimateItem, wbsItem: bottomWbsItem};
          }
        }
      }
    }
    
    return undefined;
  }

  //=============================================================================
  // queryChooseWbsItem: Query handler for ChooseWbsItem
  //=============================================================================
  public queryChooseWbsItem(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleCell) {
      const wbsCell = this.getFocusCellEstimateItemAndWbsItem();
      canOpen = !!wbsCell;
    }

    if (state) 
      state.isDisabled = !canOpen;

    return canOpen;
  }

  //=============================================================================
  // executeChooseWbsItem : Execute handler for ChooseWbsItem
  //=============================================================================
  public executeChooseWbsItem(arg?: any): boolean {
    const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = estimateViewRecManager.estimate;

    if (this.queryChooseBox(undefined)) {
      const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === "chooseWbsItem");
      if (modalAdapter) {
        const wbsCell = this.getFocusCellEstimateItemAndWbsItem();

        if (wbsCell?.wbsItem?.wbsType?.wbsHierarchy) {
          const wbsType = wbsCell.wbsItem.wbsType;

          modalAdapter.confirmClicked = (wbsItemId) => {
            const estimateItem = wbsCell.estimateItem;
            let wbsItem: WbsItem | undefined;
            if (!wbsItemId)
              wbsItem = wbsType.unassignedWbsItem;
            else
              wbsItem = estimateViewRecManager.estimate.wbsItems.firstOrDefault(wi => wi.id === wbsItemId);
    
            if (wbsItem) {
              let trackableChangeUpdate = estimateItem.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
              trackableChangeUpdate.changeMethod = ChangeMethod.SelectFromList;
              estimateViewRecManager.fieldWasChangedTrackableChange(estimateItem, trackableChangeUpdate, undefined);
            }

            estimate.updateAlternateActivation(undefined);
            // in case there are items visible whose isActive state has changed
    
            const viewInfo = this.viewState.getViewInfo();
            if (viewInfo.key !== ViewInfoKeys.Takeoff)
              this.viewState.viewTableRowsChangedSync(ViewTableRowsChangedReason.rows)
              
            this.viewState.invalidateGrid();

            modalAdapter.hide();
            this.viewState.setFocusOnGrid();
          };

          modalAdapter.cancelClicked = (value) => {
            this.viewState.setFocusOnGrid();

            modalAdapter.hide();
          };

          modalAdapter.init({wbsHierarchyId: wbsType.wbsHierarchy.id, initialWbsItemId: wbsCell.wbsItem.id, isUnassignedWbsItem: wbsCell.wbsItem.isUnassignedWbsItem});
          modalAdapter.show();
          return true;
        }
      }
    }

    return false;
  }
 }
