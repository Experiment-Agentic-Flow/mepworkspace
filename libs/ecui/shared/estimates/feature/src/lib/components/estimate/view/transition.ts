import { Injectable, OnDestroy } from "@angular/core";
import { DisplayCategory, RepositoryById } from "@hcworkspace/ecui/utils-common";
import { ViewState, ViewTableRowsChangedReason, UndoRedoStack, ViewInfo, AddSubtractZero } from "@hcworkspace/ecui/ui-common";
import { WbsDto as WbsItemDto, WbsService } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsTypeDto, WbsTypeClients } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
//import { CostType, CostTypeDto } from "@hcworkspace/ecui/shared/cost-types/data-access";
import { ViewInfoLoader } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader";
import { DefaultViewRecManager } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/default-view-rec-manager";
import { FieldInfo } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@ngneat/transloco";
import { EstimateService, MEPEstimateDto, EstimateItemService, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FormulaRepository } from "@hcworkspace/ecui/shared/formulas/data-access";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { TotalsPageRowItem, TotalsPageRowItemGroupRow } from "../../../data/totalspagerowitem";
import { WbsType } from "../../../data/WbsType";
import { WbsItem } from "../../../data/WbsItem";
import { TotalsPageItem } from "../../../data/totalspageitem";
import { Estimate } from "../../../data/Estimate";
import { EstimateItemNotifier, EstimateViewRecManager } from "../../../data/EstimateViewRecManager";
import { EstimateDataSource, EstimateDataSourceParts } from "../../../data/EstimateDataSource";
import { EstimateLoader } from "../../../services/EstimateLoader";
import { EstimateDataAccess } from "../../../services/EstimateDataAccess";
import { EstimateItem, EstimateItemGroupRow } from "../../../data/EstimateItem";
import { TypeId } from "../../../data/TypeId";
import { CostItem } from "../../../data/CostItem";
import { CostTypeDto } from "@hcworkspace/ecui/shared/cost-types/data-access";
import { EstimateFieldInfoTemplates } from "../../../data/EstimateFieldInfoTemplates";
import { EstimateFieldsLoader } from "../../../data/EstimateFieldsLoader";
import { DefaultTwineViews } from "../../../views/DefaultTwineViews";
import { TotalsPageItemDto } from "../../../data/totalspageitemdto";
import { CostType } from "../../../data/CostType";
import { Formula } from "@hcworkspace/ecui/shared/formulas/model";
import { WbsEstimateIntersectDto } from "libs/ecui/shared/work-breakdown-structures/data-access/src/lib/models/dto/wbs-estimate-intersect";
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { EstimatingEntity } from "../../../data/TwineRec";
import { WbsItemNotifier } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";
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
    private _mepEstimateDto: MEPEstimateDto;
    private wbsTypeDtos: WbsTypeDto[];
    private costTypeDtos: CostTypeDto[];
    private keyQuantityTypes: KeyQuantityType[];
    private wbsItemDtos: WbsItemDto[];
    private wbsEstimateIntersectDtos: WbsEstimateIntersectDto[];
    private translationLanguageChanged: TranslationLanguageChanged;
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
        private estimateService: EstimateService,
        private estimateItemsService: EstimateItemService,
        private formulaRepository: FormulaRepository,
        private translation: TranslocoService,
        public viewInfoLoader: ViewInfoLoader,
        private estimateTotalsService: EstimateTotalsService,
        public takeoffCalculatorService: TakeoffCalculatorService,        
        private wbsService: WbsService,
        private eiNotifier: EstimateItemNotifier,
        private wbsItemNotifier: WbsItemNotifier) {

        this.viewInfoLoader.upgradeOnLoad = (vi) => this.upgradeViewInfo(vi);
    
        this.undoRedoStack = new UndoRedoStack();

        this.estimateViewRecManager = new EstimateViewRecManager(this.viewState, EstimateItem.typeId, translation, this.takeoffCalculatorService, this.undoRedoStack);
        this.estimateViewRecManager.viewGroupRecFactory = EstimateItemGroupRow.factory;
        this.estimateViewRecManager.orderOverride = EstimateItem.orderOverride;
        this.estimateViewRecManager.viewGroupRecTotalsComplete = EstimateItemGroupRow.totalsComplete;
        this.estimateViewRecManager.viewGroupRecAddSubtractZero = (toRec: EstimatingEntity, fromRec: EstimatingEntity, mode: AddSubtractZero) => this.addSubtractZeroTotals(toRec, fromRec, mode);
        this.estimateViewRecManager.viewRowCreate = EstimateItem.viewRowCreate;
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
              fieldName = EstimateItem.composeWbsItemFieldName(wbsCode, parts[2]);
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
        this.estimateDataSourceParts.wbsItems = undefined;
        this.estimateDataSourceParts.wbsEstimateIntersectDtos = undefined;
        this.estimateDataSourceParts.keyQuantityTypes = undefined;
        this.estimateDataSourceParts.costTypes = undefined;
        this.estimateDataSourceParts.systemWbsTypes = undefined;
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

    setEstimates(value: Estimate, dto: MEPEstimateDto) {
        this._estimate = value;
        this.estimateViewRecManager.viewGroupRecFactoryParams = this._estimate;

        // someday we will have a patch on the estimateService, and we won't need the dto
        this._mepEstimateDto = dto;

        this.loadEstimateFromMepEstimateDto();

        if (this._estimate) {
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

    private loadEstimateFromMepEstimateDto() {
        if (this._mepEstimateDto && this._estimate && this.estimateService && this.estimateItemsService && this.estimateTotalsService) {
            this.estimateViewRecManager.estimateDataAccess = new EstimateDataAccess(this._mepEstimateDto, this.estimate, this.estimateService, this.estimateItemsService, 
                this.estimateTotalsService, this.wbsService, this.eiNotifier, this.wbsItemNotifier);
            this._estimate.fromMepEstimateDto(this._mepEstimateDto);
            if ( ! this._estimate.info.alternateBaseEstimateName)
                this._estimate.info.alternateBaseEstimateName = this.translation.translate("estimates.estimate.alternate.baseEstimateName");            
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
            this.wbsItemDtos &&
            this.costTypeDtos &&
            this.keyQuantityTypes &&
            this.wbsTypeDtos &&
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
            this.estimateDataSourceParts.wbsTypes = this.getWbsTypes(estimate);
            this.estimateDataSourceParts.wbsItems = this.getWbsItems(estimate);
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

    public loadNewWbsTypes(wbsTypeDtos: WbsTypeDto[]) {
      try {
          const estimate = this.estimate;
          const estimateDataSourceParts = new EstimateDataSourceParts(); 
          estimateDataSourceParts.wbsTypes = this.wbsTypeDtosToWbsTypes(estimate, wbsTypeDtos);
          this.estimateLoader.loadMongo(estimate, estimateDataSourceParts);
          let wbsTypeBottom = estimate.wbsTypes.getById(wbsTypeDtos.last().id);
          let wbsTypeCodeBottom = wbsTypeBottom.code;
          
          estimate.estimateItems.forEach(ei => {
              let wbsItem = ei.wbsItemsByCode[wbsTypeCodeBottom];
              if ( ! wbsItem) {
                  ei.assignWbsItemByWbsTypeCode(wbsTypeCodeBottom, wbsTypeBottom.unassignedWbsItem);
              }
          });

          this.setupFieldInfos(estimate);
          this.loadFieldDisplayCategories(TypeId.EstimateItem);
          //updated viewRecFieldInfos from which the field information is fetched while inserting the column
          this.viewState.viewRecFieldInfos = this.allEstimateItemFields;       
      } catch (error) {
      //alert("oops: estimatePartAdded: " + JSON.stringify(error));
      }
    }

    public refreshFieldInfoOnWbsDelete() {
        const estimate = this.estimate;
        this.setupFieldInfos(estimate);
        this.loadFieldDisplayCategories(TypeId.EstimateItem);
        this.viewState.viewRecFieldInfos = this.allEstimateItemFields;
    }

    public setUpViewManagerForEstimate(estimate: Estimate, typeId: TypeId) {
        if (typeId === TypeId.EstimateItem) {
            this.estimateViewRecManager.viewRecTypeId = EstimateItem.typeId;
            this.estimateViewRecManager.viewGroupRecFactory = EstimateItemGroupRow.factory;
            this.estimateViewRecManager.orderOverride = EstimateItem.orderOverride;
            this.estimateViewRecManager.viewGroupRecTotalsComplete = EstimateItemGroupRow.totalsComplete;
            this.estimateViewRecManager.viewRowCreate = EstimateItem.viewRowCreate;

            this.estimateViewRecManager.totalingFieldNames = this.estimateItemTotalingFieldNames(estimate);
            this.estimateViewRecManager.totalsBarAdditionalFieldNames = this.estimateItemTotalsBarAdditionalFieldNames(estimate);

            this.viewState.viewRecManager = this.estimateViewRecManager;
            this.viewState.viewRecFieldInfos = this.allEstimateItemFields;
            const displayCategories = this.loadFieldDisplayCategories(TypeId.EstimateItem);
            this.viewState.insertColumnManager.displayCategories = [...displayCategories];
            this.setupFooterText(this.estimate, typeId);
        } else if (typeId === TypeId.TotalsPageRowItem) {
            this.estimateViewRecManager.viewRecTypeId = TypeId.TotalsPageRowItem;
            this.estimateViewRecManager.viewGroupRecFactory = TotalsPageRowItemGroupRow.factory;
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
            //this.estimateViewRecManager.viewGroupRecFactory = TotalsPageRowItemGroupRow.factory;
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
        this.allEstimateItemFields = EstimateFieldsLoader.getEstimateItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(), costTypes, wbsTypes);
        this.allWbsItemFields = EstimateFieldsLoader.getWbsItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsWbsItems());
        this.allEstimateFields = EstimateFieldsLoader.getEstimateFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimate());
        
        if (estimate) {
            estimate.setFieldInfosByTypeId(EstimateItem.typeId, this.allEstimateItemFields);
            estimate.setFieldInfosByTypeId(TotalsPageItem.typeId, this.allTotalsPageItemFields);
            estimate.setFieldInfosByTypeId(TotalsPageRowItem.typeId, this.allTotalsPageRowItemFields);
            estimate.setFieldInfosByTypeId(WbsItem.typeId, this.allWbsItemFields);
            estimate.setFieldInfosByTypeId(Estimate.typeId, this.allEstimateFields);
        }

        const keyWbsType = wbsTypes.firstOrDefault(wt => wt.isKeyType);
        // We got all needed so update TWINE views

        this.defaultTwineViews = new DefaultTwineViews(this.translation, this.allEstimateItemFields, this.allTotalsPageRowItemFields, this.allWbsItemFields, costTypes, keyWbsType);
        this.viewInfoLoader.updateTwineViews(this.defaultTwineViews);
    }

    setEstimateItems(items: EstimateItem[]) {
        this.estimateDataSourceParts.estimateItems = items;
        this.estimatePartAdded();
    }

    setWbsTypes(wbsTypeDtos: WbsTypeDto[], estimateId: string) {
        this.wbsTypeDtos = wbsTypeDtos;
        if ( ! wbsTypeDtos)
            return;


        this.wbsTypeDtos = wbsTypeDtos.filter(wt =>
            (wt.wbsTypeClient === WbsTypeClients.system) ||
            (wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === estimateId)
        );
        this.estimatePartAdded();
    }

    getWbsTypes(estimate: Estimate): WbsType[] {
        let wbsTypes: WbsType[] = [];

        if (this.wbsTypeDtos) {
          wbsTypes = this.wbsTypeDtosToWbsTypes(estimate, this.wbsTypeDtos);
        }
        
        return wbsTypes;
      }

      private wbsTypeDtosToWbsTypes(estimate: Estimate, wbsTypeDtos: WbsTypeDto[]) : WbsType[] { 
          let wbsTypes: WbsType[] = [];

          try { 
                wbsTypeDtos.forEach(wbsTypeDto => {
                    const wbsType = new WbsType(estimate, wbsTypeDto.id, wbsTypeDto.name, wbsTypeDto.code, 0, wbsTypeDto.parentWorkBreakDownTypeId);
                    wbsType.defaultObjectKeys().forEach(key => {
                        if (wbsType[key] === undefined && wbsTypeDto[key] !== undefined)
                            wbsType[key] = wbsTypeDto[key];
                    });

                    // fix buggy
                    if (wbsType.wbsTypeClient === WbsTypeClients.estimate)
                        wbsType.isOnline = true;

                    if ( ! WbsTypeDto.isHierarchyWbsType(wbsTypeDto)) {
                        const wbsHierachy = wbsTypeDtos.firstOrDefault(dto => WbsTypeDto.isHierarchyWbsType(dto) && dto.rootWorkBreakDownTypeId === wbsTypeDto.rootWorkBreakDownTypeId);
                        if (wbsHierachy) {
                            wbsType.wbsHierarchyId = wbsHierachy.id;

                            wbsTypes.push(wbsType);
                        }
                    }
                    else {
                        wbsType.wbsHierarchyId = wbsTypeDto.rootWorkBreakDownTypeId;
                        //wbsType["rootWorkBreakDownTypeId"] = wbsTypeDto.rootWorkBreakDownTypeId;
                        wbsTypes.push(wbsType);
                    }
                });
            } catch (error) {
                //alert("oops: setWbsTypes: " + JSON.stringify(error));
            }

        return wbsTypes;
    }

    setWbsItems(wbsItemDtos: WbsItemDto[]) {
        this.wbsItemDtos = wbsItemDtos;
        if ( ! wbsItemDtos)
            return;

        //this assumes wbstypes have already been loaded and filtered to only include system and this estimate's wbstypes
        const wbsTypeIds: string[] = [];
        if (this.wbsTypeDtos) {
            this.wbsTypeDtos.forEach(wt => wbsTypeIds.push(wt.id));
        }

        //filter out wbses that are from other estimates by checking the wbstypeid
        this.wbsItemDtos = wbsItemDtos.filter(w => wbsTypeIds.includes(w.workBreakDownTypeId));
        this.estimatePartAdded();
    }

    getWbsItems(estimate: Estimate): WbsItem[] {
        const wbsItems: WbsItem[] = [];

        if (this.wbsItemDtos) {
            try {
                this.wbsItemDtos.forEach(wi => {
                    const wbsItem = new WbsItem(estimate, wi.id,  wi.code, wi.name, wi.workBreakDownTypeId, wi.parentWorkBreakDownId);
                    wbsItem.defaultObjectKeys().forEach(key => {
                        if (wbsItem[key] === undefined && wi[key] !== undefined)
                            wbsItem[key] = wi[key];
                    });

                    wbsItems.push(wbsItem);
                });
            } catch (error) {
                //alert("oops: setWbsItems: " + JSON.stringify(error));
            }
        }
        return wbsItems;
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
      
      wbsTypes = wbsTypes.filter(wt => (wt.wbsTypeClient === WbsTypeClients.system) && ! wbsTypes.firstOrDefault(wtp => wtp.parentWbsTypeId === wt.id) && wt.isOnline);

      cats = CategorizeFields.estimateItemFieldsForReprice(fieldInfos, costTypes, wbsTypes, wbsLabel);

      return cats;
    }

    private addSubtractZeroTotals(toRec: EstimatingEntity, fromRec: EstimatingEntity, mode: AddSubtractZero): void {
        if (toRec instanceof EstimateItemGroupRow) {
            const groupItem = toRec as EstimateItemGroupRow;
            const estimateItemOrUnassigned = fromRec as EstimateItem;
            let doIt = mode === AddSubtractZero.Zero || estimateItemOrUnassigned instanceof EstimateItem;
            if (doIt)
                EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(this.estimate, groupItem, estimateItemOrUnassigned, mode);
        }
    }
}    