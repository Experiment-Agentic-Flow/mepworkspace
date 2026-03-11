import { Injectable } from "@angular/core";
import { DisplayCategory, RepositoryById, TranslationUtils, UndoRedoStack } from "@hcworkspace/ecui/utils-common";
import { ViewState, ViewTableRowsChangedReason, ViewInfo, ViewRecGroupType, AddSubtractZero, ViewRow } from "@hcworkspace/ecui/ui-common";
import { WbsEstimateIntersectDto, WbsHierarchy as WbsHierarchyVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeClients } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { ViewInfoLoader } from '../../../views/view-info-loader';
import { DefaultViewRecManager } from '@hcworkspace/ecui/ui-common';
import { FieldInfo, DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService } from "@jsverse/transloco";
import { FormulaRepository } from "@hcworkspace/ecui/shared/formulas/data-access";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { TotalsPageRowItem, TotalsPageRowItemGroupRow } from "../../../data/totalspagerowitem";
import { WbsType } from "../../../data/WbsType";
import { WbsItem } from "../../../data/WbsItem";
import { TotalsPageItem } from "../../../data/totalspageitem";
import { Estimate } from "../../../data/Estimate";
import { EstimateViewRecManager } from "../../../data/EstimateViewRecManager";
import { EstimateDataSource, EstimateDataSourceParts } from "../../../data/EstimateDataSource";
import { EstimateLoader } from "../../../services/EstimateLoader";
import { EstimateDataAccess } from "../../../services/EstimateDataAccess";
import { EstimateItem, EstimateItemGroupRow } from "../../../data/EstimateItem";
import { TypeId } from "../../../data/TypeId";
import { CostItem } from "../../../data/CostItem";
import { CostTypeDto } from "@hcworkspace/ecui/shared/cost-types/model";
import { EstimateFieldInfoTemplates } from "../../../data/EstimateFieldInfoTemplates";
import { EstimateFieldsLoader } from "../../../data/EstimateFieldsLoader";
import { DefaultTwineViews } from "../../../views/DefaultTwineViews";
import { TotalsPageItemDto } from "../../../data/totalspageitemdto";
import { CostType } from "../../../data/CostType";
import { Formula } from "@hcworkspace/ecui/shared/formulas/model";
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { EstimatingEntity } from "../../../data/TwineRec";
import { TakeoffCalculatorService } from "@hcworkspace/ecui/shared/takeoff-calculator/feature";
import { CategorizeFields } from "../../../data/categorize-fields";

//=DVR===================
//  This class is basically tasked with waiting for the arrival of all the parts needed
//  displaying the grid with estimate items.  The s parts are all coming in from different facades and
//  we have to wait for all of them before we kick of displaying data.
//
//  NOTE: ithis is a bit messy at the momeent.  This will be reorganized!
//
@Injectable({ providedIn: "root" })
export class Transition {
    private _estimate: Estimate;
    private allEstimateFields: FieldInfo[] = [];
    private allEstimateItemFields: FieldInfo[] = [];
    private allTotalsPageItemFields: FieldInfo[] = [];
    private allTotalsPageRowItemFields: FieldInfo[] = [];
    private allWbsItemFields: FieldInfo[] = [];
    public estimateViewRecManager: EstimateViewRecManager;
    private wbsHierarchyVMs: WbsHierarchyVM[];
    private costTypeDtos: CostTypeDto[];
    private keyQuantityTypes: KeyQuantityType[];
    private wbsEstimateIntersectDtos: WbsEstimateIntersectDto[];
    public translationLanguageChanged: TranslationLanguageChanged;
    private totalsForThisView: string;
    public estimateDataSourceParts = new EstimateDataSourceParts();
    public undoRedoStack: UndoRedoStack;
    public estimateItemDisplayCategories: DisplayCategory[] = [];
    public totalsPageItemDisplayCategories: DisplayCategory[] = [];
    public wbsItemDisplayCategories: DisplayCategory[] = [];
    //public repriceDisplayCategories: DisplayCategory[] = [];
    public wbsDisplayCategoryLabel: string;
    public defaultTwineViews: DefaultTwineViews;

    constructor(
        public viewState: ViewState,
        public estimateLoader: EstimateLoader,
        private formulaRepository: FormulaRepository,
        private translation: TranslocoService,
        public viewInfoLoader: ViewInfoLoader,
        public takeoffCalculatorService: TakeoffCalculatorService) {

        this.viewInfoLoader.upgradeOnLoad = (vi) => this.upgradeViewInfo(vi);
    
        this.undoRedoStack = new UndoRedoStack();

        this.estimateViewRecManager = new EstimateViewRecManager(this.viewState, EstimateItem.typeId, translation, this.takeoffCalculatorService, this.undoRedoStack);
        this.estimateViewRecManager.viewGroupRecFactory = (forTotalize: boolean, params: any, template: object, viewRecGroupType?: ViewRecGroupType, viewRecGroupData?: object) => EstimateItemGroupRow.factory(forTotalize, params, template, viewRecGroupType, viewRecGroupData);
        this.estimateViewRecManager.orderOverride = (dataItem: object, fieldName: string, dataType: DataType, value: any) => EstimateItem.orderOverride(dataItem as EstimateItem, fieldName, dataType, value);
        this.estimateViewRecManager.viewGroupRecTotalsComplete = (dataItem: object, row: ViewRow, rowData: object) => EstimateItemGroupRow.totalsComplete(dataItem as EstimateItemGroupRow, row, rowData);
        this.estimateViewRecManager.viewGroupRecAddSubtractZero = (toRec: object, fromRec: object, mode: AddSubtractZero) => this.addSubtractZeroTotals(toRec as EstimatingEntity, fromRec as EstimatingEntity, mode);
        this.estimateViewRecManager.viewRowCreate = (entity: object, index: number, allRecs: object[]) => EstimateItem.viewRowCreate(entity as EstimatingEntity, index, allRecs as EstimatingEntity[]);
        this.setupProdUnit();

        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.initialize();
    }

    upgradeViewInfoFieldName(viewInfo: ViewInfo, fieldName: string): string {
      const parts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
      if (parts) {
          let wbsCode = parts[1];
          if (wbsCode.includes("#")) {
            let wbsCodeParts = wbsCode.split("#");
            if (wbsCodeParts[1].length == 1 && wbsCodeParts[1] >= "1" && wbsCodeParts[1] <= "9"){
              // new style, leave alone
            } else {
              let levelIndex = 1;
              const lowerCode = wbsCodeParts[0].toLocaleLowerCase();
              if (lowerCode.startsWith("level_") || lowerCode.startsWith("masterformat_") || lowerCode.startsWith("uniformat_")) {
                let levelParts = wbsCodeParts[0].split("_");
                levelIndex = parseInt(levelParts[1]); 
              } else if (lowerCode.startsWith("code1")) {
                levelIndex = 1; 
              } else if (lowerCode.startsWith("code2")) {
                levelIndex = 2; 
              } else if (lowerCode.startsWith("code3")) {
                levelIndex = 3; 
              } else if (lowerCode.startsWith("division")) {
                levelIndex = 1; 
              } else if (lowerCode.startsWith("major_section")) {
                levelIndex = 2; 
              } else if (lowerCode.startsWith("minor_section")) {
                levelIndex = 3; 
              } 

              wbsCode = wbsCodeParts[1] + "#" + levelIndex.toString();
              fieldName = EstimateItem.composeWbsItemFieldName(wbsCode, parts[2] as keyof WbsItem);
            }
          } 
      }
      return fieldName;
    }

    upgradeViewInfo(viewInfo: ViewInfo): boolean {
        let wasChanged = false;
        if ( ! viewInfo.version) {
            let newFieldName: string;
            viewInfo.conditions.forEach(entry => {
                if (EstimateItem.isWbsItemFieldName(entry.fieldName)) {
                    newFieldName = this.upgradeViewInfoFieldName(viewInfo, entry.fieldName);
                    if (entry.fieldName != newFieldName) {
                      entry.fieldName = newFieldName;
                      wasChanged = true;
                    }
                }
            });

            viewInfo.sorts.forEach(entry => {
                if (EstimateItem.isWbsItemFieldName(entry.fieldName)) {
                  newFieldName = this.upgradeViewInfoFieldName(viewInfo, entry.fieldName);
                    if (entry.fieldName != newFieldName) {
                      entry.fieldName = newFieldName;
                      wasChanged = true;
                    }
                }
            });

            viewInfo.columns.forEach(entry => {
                if (EstimateItem.isWbsItemFieldName(entry.fieldName)) {
                  newFieldName = this.upgradeViewInfoFieldName(viewInfo, entry.fieldName);
                    if (entry.fieldName != newFieldName) {
                      entry.fieldName = newFieldName;
                      wasChanged = true;
                    }
                }
            });

            viewInfo.version = "1.0.0";
        }

        return wasChanged;
    }


    setupProdUnit() {
      this.estimateViewRecManager.prodUnitTimeOverQuantity = this.translation.translate("productivityUnit.timeOverQuantity");
      this.estimateViewRecManager.prodUnitQuantityOverTime = this.translation.translate("productivityUnit.quantityOverTime");
      this.estimateViewRecManager.prodUnitHourText = this.translation.translate("productivityUnit.hourText");
      this.estimateViewRecManager.prodUnitUnitText = this.translation.translate("productivityUnit.unitText");
    }

    languageChanged() {
        const viewTypeId = this.estimateViewRecManager.viewRecTypeId as TypeId;
        this.totalsForThisView = this.translation.translate("spreadsheet.footerText.totals_for_this_view");
        this.setupFooterText(this.estimate, viewTypeId);
        this.setupProdUnit();
        this.wbsDisplayCategoryLabel = this.translation.translate("fieldDisplayNames.displayCategory.wbsHeader");
        // fieldinfo displaynames are translated
        this.fieldDisplayNameChanged(viewTypeId);
    }

    public fieldDisplayNameChanged(viewTypeId: TypeId) {
        this.setupFieldInfos(this.estimate);
        this.viewState.insertColumnManager.displayCategories = [...this.loadFieldDisplayCategories(viewTypeId)]; // create new array object
    }

    initialize() {
        this.estimateDataSourceParts = new EstimateDataSourceParts();
        this.estimateDataSourceParts.estimateItems = undefined;
        this.estimateDataSourceParts.totalsPageItems = undefined;
        this.estimateDataSourceParts.wbsHierarchies = undefined;
        this.estimateDataSourceParts.wbsEstimateIntersectDtos = undefined;
        this.estimateDataSourceParts.keyQuantityTypes = undefined;
        this.estimateDataSourceParts.costTypes = undefined;
    }

    addEstimateItems(estimate: Estimate, estimateItems: EstimateItem[], alreadyWiredUp = false) {
        if (estimateItems && estimateItems.length) {
            estimate.repairEstimateItemsOrder(estimateItems);

            // add the items to the estimate view model
            if (alreadyWiredUp) {
                estimateItems.forEach(ei => estimate.estimateItems.add(ei));
            } else {
                EstimateDataSource.addEstimateItemsToEstimate(estimate, estimateItems);
            }
            this.viewState.gridDataHasChanged();
        }
    }

    refreshGridAfterAddingItems(itemIdOrIds: string | string[], focusedItemRowCallback?: (rowIndex: number) => void) {
        let itemIds = Array.isArray(itemIdOrIds) ? itemIdOrIds : [itemIdOrIds];
      
        // inform the view state.  This will case the new view to be built using the records in the estimate and
        //this.viewState.setViewRecsImmediate("EstimateItem", this.estimate.estimateItems.getAll(), EstimateItemGroupRow.factory);
        this.viewState.refreshGrid(ViewTableRowsChangedReason.rows, () => {

            // try to set the focus on the takeoff column (or desrip column if not takeoff column available) of the first row that was added and is in this view

            // find the first item that is in this view
            let rowIndex = -1;
            for (let ix = 0; ix < itemIds.length; ++ix) {
              rowIndex = this.viewState.viewTable.getRowIndexFromId(itemIds[ix]);
              if (rowIndex >= 0)
                break;
            }

            let colIndex = 0;
            for (let ix = 0; ix < this.viewState.columns.length; ++ix) {
                const fieldName = this.viewState.columns[ix].fieldName;
                if (fieldName === EstimateItem.nameof("takeoffQuantity")) {
                    colIndex = ix;
                    break;
                } else if (fieldName === EstimateItem.nameof("description")) {
                    colIndex = ix;
                }
            }

            if (rowIndex >= 0 && colIndex >= 0) {
                this.viewState.setSelectionToCell(rowIndex, colIndex);
                this.viewState.setFocusOnGrid();
            }

            if (rowIndex >= 0) {
                this.viewState.gridSelectedItemChangedHandler();
            } 
            
            if (focusedItemRowCallback) {
              focusedItemRowCallback(rowIndex);
            }
        });
    }

    setEstimate(value: Estimate, estimateDataAccess: EstimateDataAccess) {
        this._estimate = value;
        this.estimateViewRecManager.viewGroupRecFactoryParams = this._estimate;

        if (this._estimate) {
            this.estimateViewRecManager.estimateDataAccess = estimateDataAccess;

            if ( ! this._estimate.estimateInfo.sections.wbs.alternateBaseEstimateName) {
                this._estimate.estimateInfo.sections.wbs.alternateBaseEstimateName = this.translation.translate("estimates.estimate.alternate.baseEstimateName");
            }

            this._estimate.unassignedWbsItemName = this.translation.translate("wbsRow.Unassigned_Wbs");
            if ( ! this._estimate.formulaRepository)
              this._estimate.formulaRepository = new RepositoryById<Formula>();
              
            if (this.formulaRepository) {
                this.formulaRepository.getFormulas().subscribe(formulas => {
                    this._estimate.formulaRepository.load(formulas);
                });
            }
        }
    }

    get estimate(): Estimate {
        return this._estimate;
    }

    updateEstimate() {
        if (this.estimateViewRecManager.estimateDataAccess) {
            this.estimateViewRecManager.estimateDataAccess.updateEstimate();
        }
    }

    private estimateItemTotalingFieldNames(estimate: Estimate): string[] {
        
        const costTypes = estimate.costTypes.getAll(); // we already have removed unused deleted cost types fro estimate.costTypes
        const fieldNames: string[] = [];

        fieldNames.push(FieldPath.nameof<EstimateItem>("total"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("grossTotal"));

        costTypes.forEach(ct => {
            const fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("total")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("totalAdjusted")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("grossTotal")));
            if ( ! ct.quantityIsNotTotalizable) {
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("quantity")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("quantityAdjusted")));
            }
        });

        return fieldNames;
    }


    private estimateItemTotalsBarAdditionalFieldNames(estimate: Estimate): string[] {
        const costTypes = estimate.costTypes.getAll();// we already have removed unused deleted cost types fro estimate.costTypes
        const fieldNames: string[] = [];

        fieldNames.push(FieldPath.nameof<EstimateItem>("takeoffQuantity"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("takeoffUnit"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("totalUnitCost"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("grossUnitCost"));
        //fieldNames.push(FieldPath.nameof<EstimateItem>("totalUnitCostAdjusted"));

        costTypes.forEach(ct => {
            const fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
            if (ct.hasHours) {
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversion")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionByUnit")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionUnit")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionAdjusted")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionAdjustedByUnit")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionInverted")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionAdjustedInverted")));
            }

            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("quantityAdjustment")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("costAdjustment")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("grossUnitCost")));
            
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("unitCost")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("unitCostAdjusted")));

            // I think we decided that back-calculated rate is not all that helpful
            // if (ct.hasRate) {
            //     fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("rate")));
            //     fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("rateAdjusted")));
            // }
        });

        return fieldNames;
    }


    public estimatePartAdded() {
        if (this.estimate &&
            this.estimateDataSourceParts.estimateItems &&
            this.estimate.totalsPageItems && this.estimate.totalsPageItems.length &&
            //this.wbsItemVMs &&
            this.costTypeDtos &&
            this.keyQuantityTypes &&
            this.wbsHierarchyVMs &&
            this.wbsEstimateIntersectDtos) {
            this.estimateDataIsReady();
        }
    }

    public estimateDataIsReady() {
        try {
        // is everybody here yet?

            //make a local copy of this
            const estimate = this.estimate;

            this.estimateViewRecManager.estimate = estimate;

            estimate.setNextEstimateItemOrder(this.estimateDataSourceParts.estimateItems);

            //DW: Needed?
            this.viewState.clearGridRows();

            this.estimateDataSourceParts.costTypes = this.getCostTypes(estimate);
            this.estimateDataSourceParts.keyQuantityTypes = this.getKeyQuantityTypes(estimate);
            this.estimateDataSourceParts.wbsHierarchies = this.getWbsHierarchies();
            this.estimateDataSourceParts.totalsPageItems = estimate.totalsPageItems.getAll();
            this.estimateDataSourceParts.wbsEstimateIntersectDtos = this.wbsEstimateIntersectDtos;

            // DON'T use timeout here or EstimateComponent will get data prematurely
            //setTimeout(() => {
                if (estimate.name === "mock estimate")
                    EstimateDataSource.buildMockEstimate(estimate);
                else
                    this.estimateLoader.loadMongo(estimate, this.estimateDataSourceParts);

                estimate.repairEstimateItemsOrder(estimate.estimateItems.getAll());

                // now that we have an estimate, we can finalize the viewManager
                this.estimateViewRecManager.viewRecParent = estimate;
                this.viewState.viewRecManager = this.estimateViewRecManager;

                this.setupFieldInfos(estimate);

                this.viewState.gridDataHasChanged();

                // for now
                this.estimateViewRecManager.calculateTotalsPage();
                /*let viewInfo = this.viewState.getViewInfo();
                if (viewInfo && viewInfo.type == ViewInfoType.TrimbleSupplied) {
                    this.viewState.setViewInfoByNameAndType(viewInfo);
                }*/

                // for the next go around
                //this.estimateDataSourceParts.estimateItems = undefined;
                //this.estimate = undefined;
            //}, 0);
        }
        catch (error) {
        //alert("oops: estimatePartAdded: " + JSON.stringify(error));
        }
    }

    public loadNewWbsHierarchy(wbsHierachy: WbsHierarchyVM, viewRecTypeId: TypeId) {
      this.loadNewWbsHierarchies(this.estimate, [wbsHierachy], viewRecTypeId);
    }

    public loadNewWbsHierarchies(estimate: Estimate, wbsHierachies: WbsHierarchyVM[], viewRecTypeId: TypeId) {
      try {
          const estimateDataSourceParts = new EstimateDataSourceParts(); 
          estimateDataSourceParts.wbsHierarchies = wbsHierachies;
          EstimateDataSource.connectEstimatePartsMongo(estimate, estimateDataSourceParts)
          
          for (const wbsHierachy of wbsHierachies) {
            let wbsTypeBottom = estimate.wbsTypes.getById(wbsHierachy.wbsTypes.last().id);
            let wbsTypeCodeBottom = wbsTypeBottom.code;
            
            estimate.estimateItems.forEach(ei => {
                let wbsItem = ei.wbsItemsByCode[wbsTypeCodeBottom];
                if ( ! wbsItem) {
                    ei.assignWbsItemByWbsTypeCode(wbsTypeCodeBottom, wbsTypeBottom.unassignedWbsItem);
                }
            });
          }

          this.setupFieldInfos(estimate);
          const displayCategories = this.loadFieldDisplayCategories(viewRecTypeId);
          this.viewState.insertColumnManager.displayCategories = [...displayCategories];

          //updated viewRecFieldInfos from which the field information is fetched while inserting the column
          this.viewState.viewRecFieldInfos = this.allEstimateItemFields;       
      } catch (error) {
      //alert("oops: estimatePartAdded: " + JSON.stringify(error));
      }
    }

    public refreshFieldInfoOnWbsDelete(viewRecTypeId: TypeId) {
        const estimate = this.estimate;
        this.setupFieldInfos(estimate);

        const displayCategories = this.loadFieldDisplayCategories(viewRecTypeId);
        this.viewState.insertColumnManager.displayCategories = [...displayCategories];

        this.viewState.viewRecFieldInfos = this.allEstimateItemFields;
    }

    public setUpViewManagerForEstimate(estimate: Estimate, typeId: TypeId) {
        if (typeId === TypeId.EstimateItem) {
            this.estimateViewRecManager.viewRecTypeId = EstimateItem.typeId;
            this.estimateViewRecManager.viewGroupRecFactory = (forTotalize: boolean, params: any, template: object, viewRecGroupType?: ViewRecGroupType, viewRecGroupData?: object) => EstimateItemGroupRow.factory(forTotalize, params, template, viewRecGroupType, viewRecGroupData);
            this.estimateViewRecManager.orderOverride = (dataItem: object, fieldName: string, dataType: DataType, value: any) => EstimateItem.orderOverride(dataItem as EstimateItem, fieldName, dataType, value);
            this.estimateViewRecManager.viewGroupRecTotalsComplete = (dataItem: object, row: ViewRow, rowData: object) => EstimateItemGroupRow.totalsComplete(dataItem as EstimateItemGroupRow, row, rowData);
            this.estimateViewRecManager.viewRowCreate = (entity: object, index: number, allRecs: object[]) => EstimateItem.viewRowCreate(entity as EstimatingEntity, index, allRecs as EstimatingEntity[]);

            this.estimateViewRecManager.totalingFieldNames = this.estimateItemTotalingFieldNames(estimate);
            this.estimateViewRecManager.totalsBarAdditionalFieldNames = this.estimateItemTotalsBarAdditionalFieldNames(estimate);

            this.viewState.viewRecManager = this.estimateViewRecManager;
            this.viewState.viewRecFieldInfos = this.allEstimateItemFields;
            const displayCategories = this.loadFieldDisplayCategories(TypeId.EstimateItem);
            this.viewState.insertColumnManager.displayCategories = [...displayCategories];
            this.setupFooterText(this.estimate, typeId);
        } else if (typeId === TypeId.TotalsPageRowItem) {
            this.estimateViewRecManager.viewRecTypeId = TypeId.TotalsPageRowItem;
            this.estimateViewRecManager.viewGroupRecFactory = (forTotalize: boolean, params: any, template: object, viewRecGroupType?: ViewRecGroupType, viewRecGroupData?: object) => TotalsPageRowItemGroupRow.factory(forTotalize, params, template);
            this.estimateViewRecManager.orderOverride = undefined;
            this.estimateViewRecManager.viewGroupRecTotalsComplete = undefined;
            this.estimateViewRecManager.viewRowCreate = undefined;

            this.estimateViewRecManager.totalingFieldNames = [];
            this.estimateViewRecManager.totalsBarAdditionalFieldNames = [];

            this.viewState.viewRecManager = this.estimateViewRecManager;
            this.viewState.viewRecFieldInfos = this.allTotalsPageRowItemFields;
            const displayCategories = this.loadFieldDisplayCategories(TypeId.TotalsPageItem);
            this.viewState.insertColumnManager.displayCategories = [...displayCategories]; 
            this.setupFooterText(this.estimate, typeId);
        } else if (typeId === TypeId.WbsItem) {
            this.estimateViewRecManager.viewRecTypeId = TypeId.WbsItem;
            this.estimateViewRecManager.orderOverride = undefined;
            this.estimateViewRecManager.viewGroupRecTotalsComplete = undefined;
            this.estimateViewRecManager.viewRowCreate = undefined;

            this.estimateViewRecManager.totalingFieldNames = [];
            this.estimateViewRecManager.totalsBarAdditionalFieldNames = [];

            this.viewState.viewRecManager = this.estimateViewRecManager;
            this.viewState.viewRecFieldInfos = this.allWbsItemFields;
            const displayCategories = this.loadFieldDisplayCategories(TypeId.WbsItem);
            this.viewState.insertColumnManager.displayCategories = [...displayCategories]; 
            this.setupFooterText(this.estimate, typeId);
        } else  {
            this.viewState.viewRecManager = new DefaultViewRecManager(typeId);
            this.viewState.viewRecFieldInfos = [];
            this.viewState.insertColumnManager.displayCategories = [...this.loadFieldDisplayCategories(typeId)];
        }
    }

    setupFooterText(estimate: Estimate, typeId: TypeId) {
        if (typeId === TypeId.EstimateItem) {
            this.viewState.setFooterDescriptionOrName(this.totalsForThisView);
        } else if (typeId === TypeId.TotalsPageRowItem) {
            this.viewState.setFooterDescriptionOrName("");
        } else  {
            this.viewState.setFooterDescriptionOrName("");
        }
    }

    setupFieldInfos(estimate: Estimate) {
        let costTypes: CostType[] = [];
        let wbsTypes: WbsType[] = [];

        let prevSuppress = TranslationUtils.suppressConsoleWarnings(this.translation, true);
        try {


            if (estimate) {
                if (estimate.costTypes) {
                    costTypes = estimate.costTypes.getAll();//.filter(ct => ! ct.isDeleted);
                    costTypes.sort((a,b) => a.order-b.order);
                    costTypes = costTypes.map(ct => EstimateFieldInfoTemplates.translateCostTypeDisplayNames(ct, this.translation));
                }

                if (estimate.wbsTypes) {
                    wbsTypes = estimate.wbsTypes.getAll();
                
                    const showOnlyEstimateWbsTypesUsedByThisEstimate = true;
                    if (showOnlyEstimateWbsTypesUsedByThisEstimate)
                        wbsTypes = wbsTypes.filter(wt => wt.estimateId === estimate.id);
                }

                this.estimateViewRecManager.totalingFieldNames = this.estimateItemTotalingFieldNames(estimate);
                this.estimateViewRecManager.totalsBarAdditionalFieldNames = this.estimateItemTotalsBarAdditionalFieldNames(estimate);
            }

            this.allTotalsPageRowItemFields = EstimateFieldsLoader.getTotalsPageRowItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsTotalsPageRowItems(), costTypes);
            this.allTotalsPageItemFields = EstimateFieldsLoader.getTotalsPageItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsTotalsPageItems());
            const estimateItemTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(estimate ? estimate.enableRateTables : false);
            this.allEstimateItemFields = EstimateFieldsLoader.getEstimateItemFieldInfos(this.translation, estimateItemTemplates, costTypes, wbsTypes);
            this.allWbsItemFields = EstimateFieldsLoader.getWbsItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsWbsItems());
            this.allEstimateFields = EstimateFieldsLoader.getEstimateFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimate());
            
            if (estimate) {
                estimate.setFieldInfosByTypeId(EstimateItem.typeId, this.allEstimateItemFields);
                estimate.setFieldInfosByTypeId(TotalsPageItem.typeId, this.allTotalsPageItemFields);
                estimate.setFieldInfosByTypeId(TotalsPageRowItem.typeId, this.allTotalsPageRowItemFields);
                estimate.setFieldInfosByTypeId(WbsItem.typeId, this.allWbsItemFields);
                estimate.setFieldInfosByTypeId(Estimate.typeId, this.allEstimateFields);
            }
        } finally {
            TranslationUtils.suppressConsoleWarnings(this.translation, prevSuppress);
        }

        const keyWbsType = wbsTypes.find(wt => wt.isKeyType);
        // We got all needed so update TWINE views

        this.defaultTwineViews = new DefaultTwineViews(this.translation, this.allEstimateItemFields, this.allTotalsPageRowItemFields, this.allWbsItemFields, costTypes, keyWbsType);
        this.viewInfoLoader.updateTwineViews(this.defaultTwineViews);
    }

    setEstimateItems(items: EstimateItem[]) {
        this.estimateDataSourceParts.estimateItems = items;
        this.estimatePartAdded();
    }

    setWbsHierarchies(wbsHierarchyVMs: WbsHierarchyVM[], estimateId: string) {
      this.wbsHierarchyVMs = wbsHierarchyVMs;
      if ( ! wbsHierarchyVMs)
            return;

      this.wbsHierarchyVMs = wbsHierarchyVMs.filter(wt =>
            (wt.wbsTypeClient === WbsTypeClients.system) ||
            (wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === estimateId)
        );

        this.estimatePartAdded();
    }

    getWbsHierarchies():WbsHierarchyVM[] {
      return this.wbsHierarchyVMs;
    }

    setWbsEstimateIntersects(wbsEstimateIntersectDtos: WbsEstimateIntersectDto[]) {
        this.wbsEstimateIntersectDtos = wbsEstimateIntersectDtos;
        if (wbsEstimateIntersectDtos) {
            this.estimatePartAdded();
        }
    }

    setTotalsPageItems(totalsPageItemDtos: TotalsPageItemDto[]) {
        const costTypeCodes = this.costTypeDtos.map(ct => ct.code);
        // commented this line for following issues MEPTW-3119,  MEPTW-3120,  MEPTW-3121,  MEPTW-3160
        // if (totalsPageItemDtos) {
            TotalsPageItem.loadItemsIntoEstimate(this.estimate, totalsPageItemDtos, costTypeCodes, this.estimateViewRecManager.estimateDataAccess, this.translation);
        // }
        this.estimatePartAdded();
    }

    setKeyQuantityTypes(keyQuantityTypes: KeyQuantityType[]) {
      this.keyQuantityTypes = keyQuantityTypes;
      this.estimatePartAdded();
    }

    getKeyQuantityTypes(estimate: Estimate): KeyQuantityType[] {
      return this.keyQuantityTypes;
    }

    setCostTypes(costTypeDtos: CostTypeDto[]) {
        this.costTypeDtos = costTypeDtos;
        this.estimatePartAdded();
    }

    getCostTypes(estimate: Estimate): CostType[] {

        const costTypes: CostType[] = [];
        if (this.costTypeDtos)
            try {
                this.costTypeDtos.forEach(ct => {
                    const costType = new CostType(estimate, ct.id, ct.name, ct.code);
                    costType.fromDto(ct);
                    costTypes.push(costType);

                });

            } catch (error) {
                //alert("oops: setCostTypes:" + JSON.stringify(error));
            }

        return costTypes;
    }

    public loadFieldDisplayCategories(typeId: TypeId): DisplayCategory[] {
        let cats: DisplayCategory[] = [];
        const wbsLabel = this.wbsDisplayCategoryLabel ?? "Work Breakdown Structures";
 
        if (typeId === TypeId.EstimateItem) {
            cats = CategorizeFields.estimateItemFields(this.estimate, this.allEstimateItemFields, this.costTypeDtos, wbsLabel);
            this.estimateItemDisplayCategories.clear();
            cats.forEach(cat => this.estimateItemDisplayCategories.push(cat));
        } else if (typeId === TypeId.TotalsPageItem) {
            cats = TotalsPageRowItem.categorizeTotalsPageItemFields(this.allTotalsPageItemFields);
            this.totalsPageItemDisplayCategories.clear();
            cats.forEach(cat => this.totalsPageItemDisplayCategories.push(cat));
        } else if (typeId === TypeId.WbsItem) {
            cats = WbsItem.categorizeWbsItemFields(this.allWbsItemFields);
            this.wbsItemDisplayCategories.clear();
            cats.forEach(cat => this.wbsItemDisplayCategories.push(cat));
        }

        return cats;
    }

    public getRepriceFieldDisplayCategories(costTypes: CostType[], wbsTypes: WbsType[]): DisplayCategory[] {
      let cats = [];
      const wbsLabel = this.translation.translate("fieldDisplayNames.displayCategory.wbsHeader");      
      const fieldInfos = this.allEstimateItemFields;
      
      wbsTypes = wbsTypes.filter(wt => (wt.wbsTypeClient === WbsTypeClients.system) && ! wbsTypes.find(wtp => wtp.parentWbsTypeId === wt.id) && wt.isOnline);

      cats = CategorizeFields.estimateItemFieldsForReprice(fieldInfos, costTypes, wbsTypes, wbsLabel);

      return cats;
    }

    private addSubtractZeroTotals(toRec: EstimatingEntity, fromRec: EstimatingEntity, mode: AddSubtractZero): void {
        if (toRec instanceof EstimateItemGroupRow) {
            const groupItem = toRec as EstimateItemGroupRow;
            const estimateItemOrUnassigned = fromRec as EstimateItem;
            let doIt = mode === AddSubtractZero.Zero || estimateItemOrUnassigned instanceof EstimateItem;
            if (doIt) {
                EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(this.estimate, groupItem, estimateItemOrUnassigned, mode);
            }
        }
    }
}    