
import { EstimateItem } from "../pre-mep/spreadsheet/data/EstimateItem";
import { CostType } from "../pre-mep/spreadsheet/data/CostType";
import { CostItem } from "../pre-mep/spreadsheet/data/CostItem";
import { WbsType } from "../pre-mep/spreadsheet/data/WbsType";
import { WbsItem } from "../pre-mep/spreadsheet/data/WbsItem";
import { Estimate } from "../pre-mep/spreadsheet/data/Estimate";
import { EstimateLoader } from "../pre-mep/spreadsheet/services/EstimateLoader";
import { EstimateFieldsLoader } from "../pre-mep/spreadsheet/data/EstimateFieldsLoader";
import { EstimateFieldInfoTemplates } from "../pre-mep/spreadsheet/data/EstimateFieldInfoTemplates";
import { ViewState as ViewStatePreMep } from "../pre-mep/spreadsheet/view/ViewState";
import { ViewState } from "./ViewState";
import { EstimateDataSource, EstimateDataSourceParts } from "../pre-mep/spreadsheet/data/EstimateDataSource";
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';
import { EstimateItemGroupRow } from "../pre-mep/spreadsheet/data/EstimateItem";

import { DefaultTwineViews } from "../pre-mep/spreadsheet/view/DefaultTwineViews";
import { ViewInfoType, ViewInfoKeys } from "../pre-mep/spreadsheet/view/ViewInfo";
import { ViewInfoLoader } from "../pre-mep/spreadsheet/services/ViewInfoLoader";
import { FieldInfo } from "../pre-mep/spreadsheet/field/FieldInfo";
import { FieldPath } from "../pre-mep/spreadsheet/field/FieldPath";
import { TestPlace } from "../pre-mep/spreadsheet/data/testplace";
import { EstimateViewManager } from "../pre-mep/spreadsheet/data/EstimateViewManager";
import { CostTypeFlags } from "apps/twineui/src/app/viewModel/cost";

//=DVR===================
// This is a transitional class that holds some things that were in the viewstate, but not belong there
// Must find a proper home for this 

export class Transition {
    private _estimate: Estimate;
    private allFields: FieldInfo[] = [];
    private estimateViewManager: EstimateViewManager;

    constructor(public _viewState: ViewState,
        public viewStatePreMep: ViewStatePreMep,

        public estimateLoader: EstimateLoader,
        public viewInfoLoader: ViewInfoLoader) {
        
        this.estimateViewManager = new EstimateViewManager(undefined);

        this.estimateViewManager.fieldValueCopier = EstimateItem.copyFieldValueFromTo;
        this.estimateViewManager.fieldValueSetter = EstimateItem.setFieldValueTo;
        this.estimateViewManager.fieldChangeCheckerRequiresRetotal = EstimateItem.fieldChangeRequiresRecalc;
        this.estimateViewManager.fieldChangeRecalcer = EstimateItem.recalcOnFieldChange;
        this.estimateViewManager.viewRecTypeId = EstimateItem.typeId;
        this.estimateViewManager.viewGroupRecFactory = EstimateItemGroupRow.factory;

    }

    public estimateDataSourceParts = new EstimateDataSourceParts();

    initialize() {
        // lets gets some fields loaded, will reload when we have costtypes or wbstypes yet
        this.allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(EstimateFieldInfoTemplates.templateFieldsEstimateItems, [], []);
        
        this._viewState.viewRecFieldInfos = this.allFields;
        this.viewStatePreMep.viewRecFieldInfos = this.allFields;
  
        
        this.viewInfoLoader.defaultTwineViews = new DefaultTwineViews(this.allFields);

        this.estimateDataSourceParts = new EstimateDataSourceParts();
        this.estimateDataSourceParts.estimateItems = undefined;
        this.estimateDataSourceParts.estimateItems = undefined;
        this.estimateDataSourceParts.wbsItems = undefined;
        this.estimateDataSourceParts.costTypes = undefined;
        this.estimateDataSourceParts.systemWbsTypes = undefined;


        
    }

    public addEstimateItems(estimateItems: EstimateItem[])
    {
       // add the items to the estimate view model
      EstimateDataSource.addEstimateItemsToEstimate(this.estimate, estimateItems);
      
      // infoem the view state.  This will case the new view to be built using the records in the estimate and 
      //this.viewStatePreMep.setViewRecsImmediate("EstimateItem", this.estimate.estimateItems.getAll(), EstimateItemGroupRow.factory);
        this.viewStatePreMep.refreshGrid();
        
      // try to set the focus on the takeoff column of the first row that was added
      // TODO: this needs work
      let rowIndex = this.viewStatePreMep.viewTable.getRowIndexFromId(estimateItems[0].id);
      let col = this.viewStatePreMep.viewRecFieldInfos.firstOrDefault(f => f.fieldName == EstimateItem.nameof("takeoffQuantity"));
      let colIndex = 0;
      if (col)
        colIndex = this.viewStatePreMep.viewRecFieldInfos.indexOf(col); 
        
      if (rowIndex >= 0)
        this.viewStatePreMep.setSelection(rowIndex, colIndex);
    }


    set estimate(value: Estimate) {
        this._estimate = value;
        this.estimateDataSourceParts.estimateItems = undefined;
    }
    
    get estimate(): Estimate {
        return this._estimate;
    }

     private totalingFieldNames(costTypes: CostType[]): string[] {
         //let costTypes: CostType[] = this.estimateDataSourceParts.costTypes;
         let fieldNames: string[] = [];
    
        fieldNames.push(FieldPath.nameof<EstimateItem>("total"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("grossTotal"));
    
        costTypes.forEach(ct => {
            let fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("total")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("grossTotal")));            
            if (ct.costTypeFlags & CostTypeFlags.QuantityIsTotalizable)
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("quantity")));
        });

        return fieldNames;
    }


    public estimatePartAdded() {
        try {
            if (this.estimateDataSourceParts.estimateItems &&
                this.estimateDataSourceParts.wbsItems && //this.estimateDataSourceParts.wbsItems.length &&
                this.estimateDataSourceParts.costTypes && //this.estimateDataSourceParts.costTypes.length &&
                this.estimateDataSourceParts.wbsTypes) {// && this.estimateDataSourceParts.wbsTypes.length) {
           
                if (this.estimate.name == "mock estimate")
                    EstimateDataSource.buildMockEstimate(this.estimate);
                else
                    this.estimateLoader.loadMongo(this.estimate, this.estimateDataSourceParts);
            
                // nowe that we have an estimate, we can finalize the viewManager
                this.estimateViewManager.estimate = this._estimate;
                this.estimateViewManager.viewRecParent = this._estimate;
                this.estimateViewManager.totalingFieldNames = this.totalingFieldNames(this._estimate.costTypes.getAll());
                
                this.allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(EstimateFieldInfoTemplates.templateFieldsEstimateItems, this.estimate.costTypes.getAll(), this.estimate.wbsTypes.getAll());
                //this.allFields.forEach(f => console.log(JSON.stringify(f)));
                
                this._viewState.viewRecFieldInfos = this.allFields;
                this.viewStatePreMep.viewRecFieldInfos = this.allFields;
                
                
                this.viewStatePreMep.viewRecManager = this.estimateViewManager;

                this.viewInfoLoader.defaultTwineViews = new DefaultTwineViews(this.allFields);
                let viewInfo = this.viewStatePreMep.getViewInfo();
                if (viewInfo && viewInfo.type == ViewInfoType.TrimbleSupplied) {
                    this.viewStatePreMep.setViewInfoByNameAndType(viewInfo.name, viewInfo.type);

                    // hang in on to this for a while longer
                    this._viewState.refreshColumns();

                }

            }
        }
        catch (error) {
            //alert("oops: estimatePartAdded: " + JSON.stringify(error));
        }
    }

    setEstimateItems(items: EstimateItem[]) {
        this.estimateDataSourceParts.estimateItems = items;
        this.estimatePartAdded();
    }

    setWbsTypes(items: WbsTypeDto[]) {
        let wbsTypes: WbsType[] = [];
        try {
            if (!items || !items.length)
                return;

            items.forEach(wt => {
                let wbsType = new WbsType(this.estimate.id, wt.id, wt.name, wt.code, 0, wt.parentWorkBreakDownTypeId);
                wbsType.defaultObjectKeys().forEach(key => {
                    if (wbsType[key] == undefined && wt[key] != undefined)
                        wbsType[key] = wt[key];
                });
                wbsTypes.push(wbsType);

            });

            this.estimateDataSourceParts.wbsTypes = wbsTypes;
            this.estimatePartAdded();
        } catch (error) {
            //alert("oops: setWbsTypes: " + JSON.stringify(error));
        }
    }
    
    setWbsItems(estimateWbsItem: WbsDto[]) {
        let wbsItems: WbsItem[] = [];

        try {
            estimateWbsItem.forEach(wi => {
                let wbsItem = new WbsItem(this.estimate.id, wi.id, wi.name, wi.workBreakDownTypeId, wi.parentWorkBreakDownId);
                wbsItem.defaultObjectKeys().forEach(key => {
                    if (wbsItem[key] == undefined && wi[key] != undefined)
                        wbsItem[key] = wi[key];
                });

                wbsItems.push(wbsItem);
            });

            this.estimateDataSourceParts.wbsItems = wbsItems;
            this.estimatePartAdded();
            
        } catch (error) {
            //alert("oops: setWbsItems: " + JSON.stringify(error));
        }
            
    }

    setCostTypes(items: CostTypeDto[]) {
        let costTypes: CostType[] = [];
        try {
            if (!items || !items.length)
                return;
        
            items.forEach(ct => {
                let costType = new CostType(this.estimate.id, ct.id, ct.name, ct.code);
                costType.defaultObjectKeys().forEach(key => {
                    if (costType[key] == undefined && ct[key] != undefined)
                        costType[key] = ct[key];
                });

                costTypes.push(costType);

            });
            this.estimateDataSourceParts.costTypes = costTypes;
            this.estimatePartAdded();
        } catch (error) {
            //alert("oops: setCostTypes:" + JSON.stringify(error));
        }
    }

}