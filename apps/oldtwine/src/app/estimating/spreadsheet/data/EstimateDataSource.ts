import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { WbsLink } from './WbsLink'
import { WbsItem } from './WbsItem'
import { WbsType, WbsTypeFlags } from './WbsType'
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { Formula } from './Formula'
import { FormulaPass } from './FormulaPass'
import { FormulaVariable } from './FormulaVariable'
import { FormulaVariableValue } from './FormulaVariableValue'
import { FormulaVariableChoice } from '../data/FormulaVariableChoice';
import { TemplateFieldInfo, FieldsLoader } from './FieldInfo'
import { MockData } from '../mockData/MockData'
import { TwineException } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException'
//import { HttpClient } from '@angular/common/http'


export class EstimateDataSourceParts {
    estimateItems: Array<EstimateItem>;
    wbsTypes: Array<WbsType>;
    systemWbsTypes: Array<WbsType>;
    wbsItems: Array<WbsItem>;
    wbsLinks: Array<WbsLink>;
    costTypes: Array<CostType>;
    costCenters: Array<CostCenter>;
    costItems: Array<CostItem>; 
    formulas: Array<Formula>; 
    formulaVariables: Array<FormulaVariable>; 
    formulaVariableValues: Array<FormulaVariableValue>; 
    formulaVariableChoices: Array<FormulaVariableChoice>; 
    formulaPasses: Array<FormulaPass>; 
    fieldInfos: Array<TemplateFieldInfo>;

    constructor()
    {
        this.estimateItems = [];
        this.wbsTypes = [];
        this.systemWbsTypes = [];
        this.wbsItems = [];
        this.wbsLinks = [];
        this.costCenters = [];
        this.costTypes = [];
        this.costItems = [];
        this.formulas = [];
        this.formulaPasses = [];
        this.formulaVariables = [];
        this.formulaVariableValues = [];
        this.formulaVariableChoices = [];
        this.fieldInfos = [];
    }
}

export class EstimateDataSource {

    // looks like this functionality here got moved to EstimateLoader...
    /*
    static getEstimateDataSource(baseUrl: string, number, estimateId: number): Promise<Estimate> {
        let parts = new EstimateDataSourceParts();
        const url = "api/estimating/estimates/" + estimateId + "/spreadsheet";
        const itemsKey = "items";
        const wbsTypesKey = "wbstypes";
        const wbsItemsKey = "wbs";
        const wbsLinksKey = "wbslinks";
        const costTypesKey = "costtypes";
        const costItemsKey = "costs";
        const fieldInfosKey = "fieldinfos";

        const estimate = new Estimate(estimateId);
        let failures: string[] = [];
        let timeStart = Date.now();
        let timePassed = 0;

        console.log("itemsPromise started");
        // TODO: FIX! Can we use angular HttpClient instead of jquery?
        let itemsPromise = $.getJSON(url + itemsKey)
            .then((json, statusText, xhr) => {

                // Get props for header component
                estimate.name = json["name"] ? json["name"].toString() : "";
                estimate.readOnly = json["readOnly"] == true;

                parts.estimateItems = json["items"] as Array<EstimateItem>;
                parts.estimateItems.forEach(item => { EstimateItem.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("estimateItems Promise completed. " + timePassed + " seconds from start, " + parts.estimateItems.length + " item records.");
            }, () => { failures.push(itemsKey), console.log("itemsPromise failed") });

        console.log("wbsTypesPromise started");
        let wbsTypesPromise = $.getJSON(url + wbsTypesKey)
            .then((json, statusText, xhr) => {

                parts.wbsTypes = json as Array<WbsType>;
                parts.wbsTypes.forEach(item => { WbsType.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("wbsTypes Promise completed in " + timePassed + " seconds from start, " + parts.wbsTypes.length + " wbsType records.");
            }, () => { failures.push(wbsTypesKey), console.log("wbsTypesPromise failed") });

        console.log("wbsItemsPromise started");
        let wbsItemsPromise = $.getJSON(url + wbsItemsKey)
            .then((json, statusText, xhr) => {

                parts.wbsItems = json as Array<WbsItem>;
                parts.wbsItems.forEach(item => { WbsItem.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("wbsItems Promise completed in " + timePassed + " seconds from start, " + parts.wbsItems.length + " wbsItem records.");
            }, () => { failures.push(wbsItemsKey), console.log("wbsItemsPromise failed") });

        console.log("wbsLinksPromise started");
        let wbsLinksPromise = $.getJSON(url + wbsLinksKey)
            .then((json, statusText, xhr) => {

                parts.wbsLinks = json as Array<WbsLink>;
                parts.wbsLinks.forEach(item => { WbsLink.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("wbsLinks Promise completed in " + timePassed + " seconds from start, " + parts.wbsLinks.length + " wbsLink records.");
            }, () => { failures.push(wbsLinksKey), console.log("wbsLinksPromise failed") });

        console.log("costTypesPromise started");
        let costTypesPromise = $.getJSON(url + costTypesKey)
            .then((json, statusText, xhr) => {

                parts.costTypes = json as Array<CostType>;
                parts.costTypes.forEach(item => { CostType.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("costTypes Promise completed in  " + timePassed + " seconds from start, " + parts.costTypes.length + " costType records.");
            }, () => { failures.push(costTypesKey), console.log("costTypesPromise failed") });

        console.log("costItemsPromise started");
        let costItemsPromise = $.getJSON(url + costItemsKey)
            .then((json, statusText, xhr) => {

                parts.costItems = json as Array<CostItem>;
                parts.costItems.forEach(item => { CostItem.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("costItems Promise completed in " + timePassed + " seconds from start,  " + parts.costItems.length + " costItem records.");
            }, () => { failures.push(costItemsKey), console.log("costItemsPromise failed") });

        let fieldInfosPromise = $.getJSON(url + fieldInfosKey)
            .then((json, statusText, xhr) => {

                parts.fieldInfos = json as Array<TemplateFieldInfo>;
                parts.fieldInfos.forEach(item => { Object.setPrototypeOf(item, TemplateFieldInfo.prototype);});

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("fieldInfos Promise completed in " + timePassed + " seconds from start,  " + parts.fieldInfos.length + " fieldInfo records.");
            }, () => { failures.push(fieldInfosKey), console.log("fieldInfosPromise failed") });

        let combinedpromise = $.when(itemsPromise, wbsTypesPromise, wbsItemsPromise, wbsLinksPromise, costTypesPromise, costItemsPromise, fieldInfosPromise)
            .then(() => {

                timePassed = ((Date.now() - timeStart) / 1000);

                console.log("master estimate Promise completed, total load time was " + timePassed + " seconds.");

                this.connectEstimateParts(estimate, parts);

                estimate.estimateIsLoaded();
                return estimate;
            });

        return combinedpromise;
    }


    static getEstimateRecordSet(baseUrl: string,
        orgId: string,
        projectId: number,
        estimateId: number,
        typeId: string): Promise<EstimatingEntity[]> {
        let parts = new EstimateDataSourceParts();
        const url = "api/estimating/estimates/" + estimateId + "/spreadsheet";
        const itemsKey = "items";
        const wbsTypesKey = "wbstypes";
        const wbsItemsKey = "wbs";
        const wbsLinksKey = "wbslinks";
        const costTypesKey = "costtypes";
        const costItemsKey = "costs";
        const fieldInfosKey = "fieldinfos";

        let failures: string[] = [];
        let timeStart = Date.now();
        let timePassed = 0;

        if (typeId == EstItem.typeId) {
            console.log("itemsPromise started");
            // TODO: FIX! Can we use angular HttpClient instead of jquery?
            return $.getJSON(url + itemsKey)
                .then((json, statusText, xhr) => {

                        parts.estimateItems = json as Array<EstimateItem>;
                        parts.estimateItems.forEach(item => { EstimateItem.promoteJSONRec(item, null); });
                        return parts.estimateItems;
                    },
                    () => { console.log("itemsPromise failed") });
        } else if (typeId == WbsType.typeId) {
            console.log("wbsTypesPromise started");
            return $.getJSON(url + wbsTypesKey)
                .then((json, statusText, xhr) => {
                        parts.wbsTypes = json as Array<WbsType>;
                        parts.wbsTypes.forEach(item => { WbsType.promoteJSONRec(item, null); });
                        return parts.wbsTypes;
                    },
                    () => { console.log("wbsTypesPromise failed") });
        } else if (typeId == WbsItem.typeId) {
            console.log("wbsItemsPromise started");
            return $.getJSON(url + wbsItemsKey)
                .then((json, statusText, xhr) => {

                        parts.wbsItems = json as Array<WbsItem>;
                        parts.wbsItems.forEach(item => { WbsItem.promoteJSONRec(item, null); });
                        return parts.wbsItems;
                    },
                    () => { console.log("wbsItemsPromise failed") });
        } else if (typeId == WbsLink.typeId) {
            return $.getJSON(url + wbsLinksKey)
                .then((json, statusText, xhr) => {

                        parts.wbsLinks = json as Array<WbsLink>;
                        parts.wbsLinks.forEach(item => { WbsLink.promoteJSONRec(item, null); });
                        return parts.wbsLinks;
                    },
                    () => { console.log("wbsLinksPromise failed") });

        } else if (typeId == CostType.typeId) {
            return $.getJSON(url + costTypesKey)
                .then((json, statusText, xhr) => {

                        parts.costTypes = json as Array<CostType>;
                        parts.costTypes.forEach(item => { CostType.promoteJSONRec(item, null); });
                        return parts.costTypes;

                    },
                    () => { console.log("costTypesPromise failed") });

        } else if (typeId == CostItem.typeId) {
            return $.getJSON(url + costItemsKey)
                .then((json, statusText, xhr) => {

                        parts.costItems = json as Array<CostItem>;
                        parts.costItems.forEach(item => { CostItem.promoteJSONRec(item, null); });
                        return parts.costItems;
                    },
                    () => { console.log("costItemsPromise failed") });

        }

        return new Promise((resolve, reject) => {
            let empty: EstimatingEntity[] = [];
            resolve(empty);
        });
    }

    // This could be how to load the basic spreadsheet-ready estimate in one go.
    static getEstimate(baseUrl: string, orgId: string, projectId: number, estimateId: number): Promise<Estimate> {
        let parts = new EstimateDataSourceParts();
        const url = baseUrl + "api/estimating/estimates/" + estimateId + "/spreadsheet";
        const itemsKey = "items";
        const wbsTypesKey = "wbstypes";
        const wbsItemsKey = "wbs";
        const wbsLinksKey = "wbslinks";
        const costTypesKey = "costtypes";
        const costItemsKey = "costs";

        const estimate = new Estimate(estimateId);
        let timeStart = Date.now();
        let timeStart2 = 0;
        let timePassed = 0;

        console.log("getEstimateData Promise started");

        // TODO: FIX! Can we use angular HttpClient instead of jquery?
        return $.getJSON(url)
            .then((json, statusText, xhr) => {

                timePassed = ((Date.now() - timeStart) / 1000);
                console.log("getJSON Promise completed, total load time was " + timePassed + " seconds.");

                // Get properties for header component
                estimate.name = json.name;
                estimate.readOnly = json.readOnly == true;

                timeStart2 = Date.now();

                //get the records
                parts.estimateItems = json[itemsKey] as Array<EstimateItem>;
                parts.wbsTypes = json[wbsTypesKey] as Array<WbsType>;
                parts.wbsItems = json[wbsItemsKey] as Array<WbsItem>;
                parts.wbsLinks = json[wbsLinksKey] as Array<WbsLink>;
                parts.costTypes = json[costTypesKey] as Array<CostType>;
                parts.costItems = json[costItemsKey] as Array<CostItem>;

                timePassed = ((Date.now() - timeStart2) / 1000);
                console.log("records converted to arrays, total time was " + timePassed + " seconds.");


                timeStart2 = Date.now();

                parts.estimateItems.forEach(item => { EstimateItem.promoteJSONRec(item, estimate); });
                parts.costTypes.forEach(item => { CostType.promoteJSONRec(item, estimate); });
                parts.costItems.forEach(item => { CostItem.promoteJSONRec(item, estimate); });
                parts.wbsTypes.forEach(item => { WbsType.promoteJSONRec(item, estimate); });
                parts.wbsItems.forEach(item => { WbsItem.promoteJSONRec(item, estimate); });
                parts.wbsLinks.forEach(item => { WbsLink.promoteJSONRec(item, estimate); });

                timePassed = ((Date.now() - timeStart2) / 1000);
                console.log("records promoted to prototyped objects, total time was " + timePassed + " seconds.");

                this.connectEstimateParts(estimate, parts);

                estimate.estimateIsLoaded();
                return estimate;
            }).fail(e => {
                console.log(e);
            });
    }
    */

    static getEstItemsMockData(estimateId: number): Array<EstimateItem> {
        let estimateItems = new Array<EstimateItem>();

        const jsonEstItems = MockData.getEstimateItems1();
        for (let i = 0; i < jsonEstItems.length; i++) {
            let estimateItem = new EstimateItem(
                estimateId,
                jsonEstItems[i].id);
            estimateItem.order = jsonEstItems[i].order;
            estimateItem.description = jsonEstItems[i].description;
            estimateItem.itemCode = jsonEstItems[i].itemCode;

            let value = jsonEstItems[i]["takeoffQuantity"];
            estimateItem.takeoffQuantity = value ? value : 0;
            estimateItem.takeoffUnit = jsonEstItems[i].takeoffUnit;

            value = jsonEstItems[i].totalUnitPrice;
            estimateItem.totalUnitPrice = value ? value : 0;

            value = jsonEstItems[i]["total"];
            estimateItem.total = value ? value : 0;

            estimateItems.push(estimateItem);
        }

        return estimateItems;
    }

    static getWbsTypesMockData(estimateId: number): Array<WbsType> {
        let wbsTypes = new Array<WbsType>();

        const jsonWbsTypes = MockData.getWbsTypes1();
        for (let i = 0; i < jsonWbsTypes.length; i++) {
            let flags: WbsTypeFlags = jsonWbsTypes[i].wbsTypeFlags;
            if (flags & WbsTypeFlags.NoCodeField)
                flags |= WbsTypeFlags.NameKey;
            else
                flags |= WbsTypeFlags.CodeKey;

            let wbsType = new WbsType(
                estimateId,
                jsonWbsTypes[i].id,
                jsonWbsTypes[i].name,
                jsonWbsTypes[i].code,
                flags,
                jsonWbsTypes[i].parentWbsTypeId);
            wbsTypes.push(wbsType);
        }

        return wbsTypes;
    }

    static getWbsItemsMockData(estimateId: number): Array<WbsItem> {
        let wbsItems = new Array<WbsItem>();

        const jsonWbsItems = MockData.getWbsItems1();
        for (let i = 0; i < jsonWbsItems.length; i++) {
            let jsonWbsItem = jsonWbsItems[i];
            let parentId = Object.defaultIfUndefined<number>(jsonWbsItem["parentWbsItemId"], 0);
            let wbsItem = new WbsItem(estimateId, jsonWbsItem.id, jsonWbsItem.name, 0, parentId);

            for (let prop in jsonWbsItem) {
                if (jsonWbsItem.hasOwnProperty(prop))
                    wbsItem[prop] = jsonWbsItem[prop];
            }

            wbsItems.push(wbsItem);
        }

        return wbsItems;
    }

    static getWbsLinkMockData(estimateId: number): Array<WbsLink> {
        // for now read mock data
        let wbsLinks = new Array<WbsLink>();
        const jsonWbsLinks = MockData.getWbsLinks1();
        for (let i = 0; i < jsonWbsLinks.length; i++) {
            let link = new WbsLink(
                estimateId, 
                jsonWbsLinks[i].itemId,
                jsonWbsLinks[i].wbsItemId);
            wbsLinks.push(link);
        }

        return wbsLinks;
    }

    static getCostTypesMockData(estimateId: number): Array<CostType> {
        let costTypes = new Array<CostType>();

        const jsonCostTypes = MockData.getCostTypes1();
        for (let i = 0; i < jsonCostTypes.length; i++) {
            let costType = new CostType(estimateId,
                jsonCostTypes[i].id,
                jsonCostTypes[i].name,
                jsonCostTypes[i].code,
                jsonCostTypes[i].costTypeFlags);
            costTypes.push(costType);
        }

        return costTypes;
    }

    static getCostItemsMockData(estimateId: number): Array<CostItem> {
        let costItems = new Array<CostItem>();

        const jsonCostItems = MockData.getCostItems1();
        for (let i = 0; i < jsonCostItems.length; i++) {
            let jsonCostItem = jsonCostItems[i];
            let costItem = new CostItem(estimateId, jsonCostItem.id);

            for (let prop in jsonCostItem) {
                if (jsonCostItem.hasOwnProperty(prop))
                    costItem[prop] = jsonCostItem[prop];
            }

            costItems.push(costItem);
        }

        return costItems;
    }

    static connectEstimateParts(estimate: Estimate, parts: EstimateDataSourceParts) {
        let timeStart = Date.now();
        let timeEnd = 0;
        let secondsPassed = 0;
        let timeStart2 = timeStart;

        try {
            parts.formulas.forEach(formula => estimate.formulas.add(formula));

            parts.formulaVariables.forEach(formulaVariable => {
                let formula = estimate.formulas.getById(formulaVariable.formulaId);
                if (formula)
                    formula.formulaVariables.add(formulaVariable);

                estimate.formulaVariables.add(formulaVariable);
            });


            parts.estimateItems.forEach((item) => estimate.estimateItems.add(item));

            // connect parents to children
            parts.estimateItems.forEach((item: EstimateItem) => {
                estimate.connectEstimateItemToParents(item);

                if (item.formulaId > 0)
                    item.formula = estimate.formulas.getById(item.formulaId);
            });

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up items in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            parts.wbsTypes.forEach((wbsType) => estimate.wbsTypes.add(wbsType));

            // hook up the wbsType parents 
            estimate.wbsTypes.forEach(wt => {
                if (wt.parentWbsTypeId) {
                    wt.parentWbsType = estimate.wbsTypes.getById(wt.parentWbsTypeId);
                }
            });

            let ancestorOrder: WbsType[] = [];
            let allWbsTypes = estimate.wbsTypes.getAll();
            // build a list where the first items are level 0, next are levcel 1, then level 2, etc.
            while (ancestorOrder.length < allWbsTypes.length) {
                allWbsTypes.forEach(wt => {
                    let addToAncestorList = ! ancestorOrder.any(awt => awt == wt) &&
                        (wt.parentWbsType == undefined || ancestorOrder.any(awt => awt == wt.parentWbsType));
                    if (addToAncestorList)
                        ancestorOrder.push(wt);
                });
            }

            // set up the unassigned items (we also hook up the parentage)
            ancestorOrder.forEach(wt => {
                let wbsItem = wt.createUnassignedWbsItem();
                if (wbsItem) {
                    estimate.wbsItems.add(wbsItem);
                    if (wbsItem.wbsType)
                        wbsItem.wbsType.wbsItems.add(wbsItem);
                }
            });

            // add the wbsItems 
            parts.wbsItems.forEach((wbsItem) => {
                let wbsType = estimate.wbsTypes.getById(wbsItem.wbsTypeId);
                if (wbsType)
                    wbsType.wbsItems.add(wbsItem);

                estimate.wbsItems.add(wbsItem);
            });

            // hook up the wbsItem parents 
            estimate.wbsTypes.forEach((wt) => {
                let parent = wt.parentWbsType;
                if (parent) {
                    wt.wbsItems.forEach((wi) => {
                        if ( ! wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                            wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                        }
                    });
                }
            });

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up wbsItems and wbsTypes in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            // we only handle costCenter records in a cost library, we don't bring them into an estimate.  Code in variaous places
            // act differently if the cost centers are included.  In particular, costItems thatcame from a cost center will still have a
            // costCenterId in the estimate but that is only for the Update EstimateItem to CostLibrary feature.
            if (estimate.isCostLibrary)
                parts.costCenters.forEach((costCenter) => estimate.costCenters.add(costCenter));

            parts.costTypes.forEach((costType) => estimate.costTypes.add(costType));

            parts.costItems.forEach((costItem) => {
                estimate.costItems.add(costItem);

                let costType = estimate.costTypes.getById(costItem.costTypeId);
                if (costType)
                    costType.costItems.add(costItem);
            });

            if (estimate.isCostLibrary)
                estimate.connectCostItemsToCostCenters();

            // hook up jobcostcategory
            estimate.costTypes.forEach(costType => {
                costType.costItems.forEach(costItem => {
                    if (costItem.jobCostCategoryId)
                        costItem.jobCostCategoryWbsItem = estimate.wbsItems.getById(costItem.jobCostCategoryId);
                });
            });


            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up costItems and costTypes in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            estimate.connectWbsItemsToEstimateItems(parts.wbsLinks);

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up wbsItems to estimateitems in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            estimate.connectCostItemsToEstimateItems();

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up costitems to estimateitems in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;


            parts.formulaPasses.forEach(formulaPass => {
                let estimateitem = estimate.estimateItems.getById(formulaPass.itemId);

                if (estimateitem) {
                    formulaPass.estimateItem = estimateitem;
                    estimateitem.formulaPasses.add(formulaPass);
                }

                estimate.formulaPasses.add(formulaPass);
            });

            parts.formulaVariableChoices.forEach(formulaVariableChoice => {
                let formulaVariable = estimate.formulaVariables.getById(formulaVariableChoice.variableId);
                if (formulaVariable) {
                    formulaVariable.formulaVariableChoices.add(formulaVariableChoice);

                    formulaVariableChoice.formulaVariable = formulaVariable;
                }
                
                estimate.formulaVariableChoices.add(formulaVariableChoice);
            });

            parts.formulaVariableValues.forEach(formulaVariableValue => {
                let formulaPass = estimate.formulaPasses.getById(formulaVariableValue.passId);
                if (formulaPass) {
                    formulaPass.formulaVariableValues.add(formulaVariableValue);

                    formulaVariableValue.formulaPass = formulaPass;
                }

                /*
                let formulaVariable = estimate.formulaVariables.getById(formulaVariableValue.variableId);
                if (formulaVariable) {
                    formulaVariable.addFormulaVariableValue(formulaVariableValue);

                    formulaVariableValue.setFormulaVariable(formulaVariable);
                }
                */

                estimate.formulaVariableValues.add(formulaVariableValue);
            });

            estimate.estimateFieldInfoTemplates.set(EstimateItem.typeId, FieldsLoader.getDefaultTemplateFields(EstimateItem.typeId));
            estimate.estimateFieldInfoTemplates.set(WbsItem.typeId, FieldsLoader.getDefaultTemplateFields(WbsItem.typeId));
            estimate.estimateFieldInfoTemplates.set(WbsType.typeId, FieldsLoader.getDefaultTemplateFields(WbsType.typeId));
            estimate.estimateFieldInfoTemplates.set(CostType.typeId, FieldsLoader.getDefaultTemplateFields(CostType.typeId));
            estimate.estimateFieldInfoTemplates.set(CostCenter.typeId, FieldsLoader.getDefaultTemplateFields(CostCenter.typeId));
            estimate.estimateFieldInfoTemplates.set(Formula.typeId, FieldsLoader.getDefaultTemplateFields(Formula.typeId));
            estimate.estimateFieldInfoTemplates.set(FormulaVariable.typeId, FieldsLoader.getDefaultTemplateFields(FormulaVariable.typeId));

            estimate.retotalWbsItems();

        } catch (ex) {
            TwineException.logException(ex);
        }

        timeEnd = Date.now();
        secondsPassed = ((timeEnd - timeStart) / 1000);
        let recordCount = parts.estimateItems.length +
            parts.estimateItems.length +
            parts.wbsTypes.length +
            parts.wbsItems.length +
            parts.costTypes.length +
            parts.costItems.length +
            parts.formulas.length +
            parts.formulaVariables.length +
            parts.formulaPasses.length +
            parts.formulaVariableValues.length +
            parts.wbsLinks.length;


        console.log("'connectEstimateParts' processed " + recordCount + " records in " + secondsPassed + " seconds.");
    }

    static buildMockEstimate(estimate: Estimate)
    {
        let parts = new EstimateDataSourceParts();

        try {
            let estimateId = estimate.id;

            parts.estimateItems = this.getEstItemsMockData(estimateId);
            parts.costTypes = this.getCostTypesMockData(estimateId);
            parts.wbsTypes = this.getWbsTypesMockData(estimateId);
            parts.costItems = this.getCostItemsMockData(estimateId);
            parts.wbsItems = this.getWbsItemsMockData(estimateId);
            parts.wbsLinks = this.getWbsLinkMockData(estimateId);
        } catch(ex) {
            TwineException.logException(ex);
        }

        this.connectEstimateParts(estimate, parts);
        estimate.estimateIsLoaded();
    }
}

