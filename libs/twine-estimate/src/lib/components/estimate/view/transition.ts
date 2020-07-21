import { Injectable } from "@angular/core";
import { EstimateItem } from "../spreadsheet/data/EstimateItem";
import { CostType } from "../spreadsheet/data/CostType";
import { CostItem } from "../spreadsheet/data/CostItem";
import { WbsType } from "../spreadsheet/data/WbsType";
import { WbsItem } from "../spreadsheet/data/WbsItem";
import { Estimate } from "../spreadsheet/data/Estimate";
import { EstimateLoader } from "../spreadsheet/services/EstimateLoader";
import { EstimateFieldsLoader } from "../spreadsheet/data/EstimateFieldsLoader";
import { DisplayCategory } from "../spreadsheet/util/displaycategory";
import { EstimateFieldInfoTemplates } from "../spreadsheet/data/EstimateFieldInfoTemplates";
import { ViewState  } from "../spreadsheet/view/ViewState";
//import { ViewState } from "./ViewState";
import { EstimateDataSource, EstimateDataSourceParts } from "../spreadsheet/data/EstimateDataSource";
import { WbsDto as WbsItemDto } from "@hcworkspace/twine-persist";
import { WbsTypeDto } from "@hcworkspace/twine-persist";
import { CostTypeDto } from "@hcworkspace/twine-persist";
import { EstimateItemGroupRow } from "../spreadsheet/data/EstimateItem";

import { DefaultTwineViews } from "../spreadsheet/view/DefaultTwineViews";
import { ViewRecManager, BatchChangeType } from "../spreadsheet/view/ViewRecManager";
import { ViewInfoLoader } from "../spreadsheet/services/ViewInfoLoader";
import { FieldInfo } from "../spreadsheet/field/FieldInfo";
import { FieldPath } from "../spreadsheet/field/FieldPath";
import { TestPlace } from "../spreadsheet/data/testplace";
import { EstimateViewManager } from "../spreadsheet/data/EstimateViewManager";
import { ViewRow } from "../spreadsheet/view/ViewRow";
import { TranslocoService } from "@ngneat/transloco";
import { StopWatch } from '../spreadsheet/view/StopWatch';
import { takeUntil, filter } from "rxjs/operators";
import { Subject } from "rxjs";
import { EstimateItemService } from "@hcworkspace/twine-persist";
import { EstimateService } from '@hcworkspace/twine-persist';
//import { UpdateToEstimate } from "../spreadsheet/services/UpdateToEstimate";
//import { DeleteFromEstimate } from "../spreadsheet/services/DeleteFromEstimate";
//import { AddItemToEstimate } from '../spreadsheet/services/AddItemToEstimate';
import { EstimateDataAccess } from '../spreadsheet/services/EstimateDataAccess';
import { MEPEstimateDto  } from "@hcworkspace/twine-persist";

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
    private allFields: FieldInfo[] = [];
    public estimateViewManager: EstimateViewManager;
    private _mepEstimateDto: MEPEstimateDto;
    private wbsTypeDtos: WbsTypeDto[];
    private costTypeDtos: CostTypeDto[];
    private wbsItemDtos: WbsItemDto[];

    constructor(
        public viewStatePreMep: ViewState,
        public estimateLoader: EstimateLoader,
        private estimateService: EstimateService,        
        private estimateItemsService: EstimateItemService,        
        private translation: TranslocoService,
        public viewInfoLoader: ViewInfoLoader) {

        this.estimateViewManager = new EstimateViewManager();
        // Or create its EDA here but w/o the DTO

        this.estimateViewManager.fieldValueCopier = EstimateItem.copyFieldValueFromTo;
        this.estimateViewManager.fieldValueSetter = EstimateItem.setFieldValueTo;
        this.estimateViewManager.fieldChangeCheckerRequiresRetotal = EstimateItem.fieldChangeRequiresRecalc;
        this.estimateViewManager.viewRecTypeId = EstimateItem.typeId;
        this.estimateViewManager.viewGroupRecFactory = EstimateItemGroupRow.factory;
        this.estimateViewManager.orderOverride = EstimateItem.orderOverride;      
        this.estimateViewManager.batchChangeBegin = (type: BatchChangeType) => { this.batchChangeBegin(type)};
        this.estimateViewManager.batchChangeEnd = (type: BatchChangeType) => { this.batchChangeEnd(type)};
        this.estimateViewManager.viewGroupRecTotalsComplete = EstimateItemGroupRow.totalsComplete;
      
        this.initialize();
        // this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
        //     this.estimatePartAdded();
        //   });
      
        //   this.translation.events$
        //     .pipe(filter(e => e.type === 'translationLoadSuccess'))
        //     .pipe(takeUntil(this.unsubscribe))
        //     .subscribe(() => {
        //         this.estimatePartAdded();
        //     });
    }

    public estimateDataSourceParts = new EstimateDataSourceParts();

    initialize() {
        // lets gets some fields loaded, will reload when we have costtypes or wbstypes yet
        this.allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(),[], []);

        this.viewStatePreMep.viewRecFieldInfos = this.allFields;

        this.viewInfoLoader.defaultTwineViews = new DefaultTwineViews(this.translation,this.allFields, []);

        this.estimateDataSourceParts = new EstimateDataSourceParts();
        this.estimateDataSourceParts.estimateItems = undefined;
        this.estimateDataSourceParts.estimateItems = undefined;
        this.estimateDataSourceParts.wbsItems = undefined;
        this.estimateDataSourceParts.costTypes = undefined;
        this.estimateDataSourceParts.systemWbsTypes = undefined;
    }

    private batchChangeBegin(type: BatchChangeType): void {
        if (this.estimateViewManager && this.estimateViewManager.estimateDataAccess) {
            switch (type) {
                case BatchChangeType.Update: {
                    this.estimateViewManager.estimateDataAccess.batchUpdateBegin();
                    break;
                }
                
                case BatchChangeType.Delete: {
                    this.estimateViewManager.estimateDataAccess.batchDeleteBegin();
                    break;
                }

                case BatchChangeType.Add: {
                    this.estimateViewManager.estimateDataAccess.batchAddBegin();
                    break;
                }
            }
        }
    }

    private batchChangeEnd(type: BatchChangeType): void {
        if (this.estimateViewManager && this.estimateViewManager.estimateDataAccess) {
            switch (type) {
                case BatchChangeType.Update: {
                    this.estimateViewManager.estimateDataAccess.batchUpdateEnd();
                    break;
                }
                    
                case BatchChangeType.Delete: {
                    this.estimateViewManager.estimateDataAccess.batchDeleteEnd();
                    break;
                }

                case BatchChangeType.Add: {
                    this.estimateViewManager.estimateDataAccess.batchAddEnd();
                    break;
                }
            }
        }
    }

    public addEstimateItems(estimate: Estimate, estimateItems: EstimateItem[], alreadyWiredUp = false) {
        if (estimateItems.length == 0)
            return;    
        
        estimate.repairEstimateItemsOrder(estimateItems);
      
        // add the items to the estimate view model
        if (alreadyWiredUp) { 
            estimateItems.forEach(ei => estimate.estimateItems.add(ei));
        } else {
            EstimateDataSource.addEstimateItemsToEstimate(estimate, estimateItems);
        }
        
        this.viewStatePreMep.gridDataHasChanged();
    }

    refreshGridAfterAddingItems(firstItemId: string) {
        // inform the view state.  This will case the new view to be built using the records in the estimate and 
        //this.viewStatePreMep.setViewRecsImmediate("EstimateItem", this.estimate.estimateItems.getAll(), EstimateItemGroupRow.factory);
        this.viewStatePreMep.refreshGrid(() => {

            // try to set the focus on the takeoff column of the first row that was added
            // TODO: this needs work
            let rowIndex = this.viewStatePreMep.viewTable.getRowIndexFromId(firstItemId);

            let colIndex = 0
            for (let ix = 0; ix < this.viewStatePreMep.columns.length; ++ix) {
                if (this.viewStatePreMep.columns[ix].fieldName == EstimateItem.nameof("takeoffQuantity")) {
                    colIndex = ix;
                    break;
                }
            }
        
            if (rowIndex >= 0 && colIndex >= 0) {
                this.viewStatePreMep.setSelection(rowIndex, colIndex);
                // Simulate focus to start editing
                this.viewStatePreMep.grid.grid.startEditing();
            }
        });
    }

    set estimate(value: Estimate) {
        this._estimate = value;
        this.estimateViewManager.viewGroupRecFactoryParams = this._estimate;
        //DW: Double check
        //this.estimatePartAdded();
        //this.estimateDataSourceParts.estimateItems = undefined;

        this.loadEstimateFromMepEstimateDto();
    }

    get estimate(): Estimate {
        return this._estimate;
    }

    set mepEstimate(dto: MEPEstimateDto) {

        // someday we will have a patch on the estimateService, and we won't need the dto
        this._mepEstimateDto = dto;

        this.estimateViewManager.estimateDataAccess = new EstimateDataAccess(this.estimateService, this.estimateItemsService, dto, this.estimate);
        this.loadEstimateFromMepEstimateDto();
    }

    get mepEstimate(): MEPEstimateDto {
        return this._mepEstimateDto;
    }

    updateMepEstimateName() {
        this._mepEstimateDto.name = this._estimate.name;
        if (this.estimateViewManager.estimateDataAccess) {
            this.estimateViewManager.estimateDataAccess.updateEstimateModifiedDate();
        }
    }

    updateMepEstimatePayload() {
        this._estimate.toDto(this._mepEstimateDto);
        if (this.estimateViewManager.estimateDataAccess) {
            this.estimateViewManager.estimateDataAccess.updateEstimateModifiedDate();
        }
    }

    private loadEstimateFromMepEstimateDto() {
        if (this._mepEstimateDto && this._estimate) {
            this._estimate.fromDto(this._mepEstimateDto);
        }
    }

    private totalingFieldNames(estimate: Estimate): string[] {
        let costTypes = estimate.costTypes.getAll()
        let fieldNames: string[] = [];

        fieldNames.push(FieldPath.nameof<EstimateItem>("total"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("grossTotal"));

        costTypes.forEach(ct => {
            let fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("total")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("totalAdjusted")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("grossTotal")));
            if ( ! ct.quantityIsNotTotalizable)
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("quantity")));
        });

        return fieldNames;
    }

    private totalsBarAdditionalFieldNames(estimate: Estimate): string[] {
        const costTypes = estimate.costTypes.getAll()
        const fieldNames: string[] = [];

        fieldNames.push(FieldPath.nameof<EstimateItem>("takeoffQuantity"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("takeoffUnit"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("totalUnitCost"));
        //fieldNames.push(FieldPath.nameof<EstimateItem>("totalUnitCostAdjusted"));
        
        costTypes.forEach(ct => {
            const fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversion")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("conversionAdjusted")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("unitCost")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("unitCostAdjusted")));
            
            if (ct.hasRate) {
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("rate")));
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("rateAdjusted")));
            }
        });

        return fieldNames;
    }

    
    public estimatePartAdded() {
        try {
            // is everybody here yet?
            if (this.estimate &&
                this.estimateDataSourceParts.estimateItems &&
                this.wbsItemDtos &&
                this.costTypeDtos &&
                this.wbsTypeDtos) {
                
                //make a local copy of this
                let estimate = this.estimate;

                this.estimateViewManager.estimate = estimate;
              
                estimate.setNextEstimateItemOrder(this.estimateDataSourceParts.estimateItems);

                //DW: Needed?
                this.viewStatePreMep.clearGridRows();
                
                this.estimateDataSourceParts.costTypes = this.getCostTypes(estimate);
                this.estimateDataSourceParts.wbsTypes = this.getWbsTypes(estimate);
                this.estimateDataSourceParts.wbsItems = this.getWbsItems(estimate);
              
                // DON'T use timeout here or EstimateComponent will get data prematurely
                //setTimeout(() => {
                    if (estimate.name == "mock estimate")
                        EstimateDataSource.buildMockEstimate(estimate);
                    else
                        this.estimateLoader.loadMongo(estimate, this.estimateDataSourceParts);
            
                    estimate.repairEstimateItemsOrder(estimate.estimateItems.getAll());

                    // now that we have an estimate, we can finalize the viewManager
                    this.estimateViewManager.viewRecParent = estimate;
                    this.estimateViewManager.totalingFieldNames = this.totalingFieldNames(estimate);
                    this.estimateViewManager.totalsBarAdditionalFieldNames = this.totalsBarAdditionalFieldNames(estimate);
                    this.viewStatePreMep.viewRecManager = this.estimateViewManager;

                    this.viewStatePreMep.gridDataHasChanged();
                    
                    this.setupFieldInfos(estimate);

                    /*let viewInfo = this.viewStatePreMep.getViewInfo();
                    if (viewInfo && viewInfo.type == ViewInfoType.TrimbleSupplied) {
                        this.viewStatePreMep.setViewInfoByNameAndType(viewInfo);
                    }*/

                    // for the next go around
                    //this.estimateDataSourceParts.estimateItems = undefined;
                    //this.estimate = undefined;
                //}, 0);
            }
        }
        catch (error) {
            //alert("oops: estimatePartAdded: " + JSON.stringify(error));
        }
    }

    
    setupFieldInfos(estimate: Estimate) {
        if (estimate && estimate.costTypes && estimate.costTypes.length) {
            let costTypes = estimate.costTypes.getAll();
            let costTypesTranslated = costTypes.map(ct => EstimateFieldInfoTemplates.translateCostTypeDisplayNames(ct, this.translation));
    
            this.allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(this.translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(), costTypesTranslated, estimate.wbsTypes.getAll());

            this.viewStatePreMep.viewRecFieldInfos = this.allFields;
        
            this.viewStatePreMep.insertColumnManager.displayCategories = this.getFieldDisplayCategories();
      
            let keyWbsType = estimate.wbsTypes.firstOrDefault(wt => wt.isKeyType) as WbsType;
            this.viewInfoLoader.defaultTwineViews = new DefaultTwineViews(this.translation, this.allFields, estimate.costTypes.getAll(), keyWbsType);
        }
    }

    setEstimateItems(items: EstimateItem[]) {
        this.estimateDataSourceParts.estimateItems = items;
        this.estimatePartAdded();
    }

    setWbsTypes(items: WbsTypeDto[]) {
        this.wbsTypeDtos = items;
        this.estimatePartAdded();
    }

    getWbsTypes(estimate: Estimate): WbsType[] {
        let wbsTypes: WbsType[] = [];

        if (this.wbsTypeDtos) {
            try {
                this.wbsTypeDtos.forEach(wbsTypeDto => {
                    let wbsType = new WbsType(estimate.id, wbsTypeDto.id, wbsTypeDto.name, wbsTypeDto.code, 0, wbsTypeDto.parentWorkBreakDownTypeId);
                    wbsType.defaultObjectKeys().forEach(key => {
                        if (wbsType[key] == undefined && wbsTypeDto[key] != undefined)
                            wbsType[key] = wbsTypeDto[key];
                    });
                    
                    if (wbsType.parentWbsTypeId) {
                        let wbsHierachy = this.wbsTypeDtos.firstOrDefault(wth => !wth.parentWorkBreakDownTypeId && wth.rootWorkBreakDownTypeId == wbsTypeDto.rootWorkBreakDownTypeId)
                        if (wbsHierachy) {
                            wbsType.wbsHierarchyId = wbsHierachy.id;

                            if (wbsHierachy.isOnline) {
                                wbsTypes.push(wbsType);
                            }
                        }
                    }
                    else {
                        if (wbsTypeDto.isOnline) {
                            wbsTypes.push(wbsType);
                        }
                    }                
                });

            } catch (error) {
                //alert("oops: setWbsTypes: " + JSON.stringify(error));
            }
        }

        return wbsTypes;
    }

    setWbsItems(wbsItemDtos: WbsItemDto[]) {
        this.wbsItemDtos = wbsItemDtos;
        this.estimatePartAdded();
    }

    getWbsItems(estimate: Estimate): WbsItem[] {
        let wbsItems: WbsItem[] = [];

        if (this.wbsItemDtos) {
            try {
                this.wbsItemDtos.forEach(wi => {
                    let wbsItem = new WbsItem(estimate.id, wi.id, wi.name, wi.workBreakDownTypeId, wi.parentWorkBreakDownId);
                    wbsItem.defaultObjectKeys().forEach(key => {
                        if (wbsItem[key] == undefined && wi[key] != undefined)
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

    setCostTypes(items: CostTypeDto[]) {
        this.costTypeDtos = items;
        this.estimatePartAdded();
    }

    getCostTypes(estimate: Estimate): CostType[] {

        let costTypes: CostType[] = [];
        if (this.costTypeDtos)
            try {
                this.costTypeDtos.forEach(ct => {
                    let costType = new CostType(estimate.id, ct.id, ct.name, ct.code);
                    costType.fromDto(ct);
                    costTypes.push(costType);

                });

            } catch (error) {
                //alert("oops: setCostTypes:" + JSON.stringify(error));
            }

        return costTypes;
    }

    public getFieldDisplayCategories(): DisplayCategory[] {
      let cats = EstimateItem.categorizeEstimateItemFields(this.allFields, this.costTypeDtos);
      return cats;
    }

}