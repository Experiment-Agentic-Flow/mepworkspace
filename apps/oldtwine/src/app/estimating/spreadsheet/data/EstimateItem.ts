import { ViewRec } from "../view/ViewUtils";
import { EstimatingEntity } from "./EstRec"
import { Estimate } from "./Estimate"
import { WbsItem } from "./WbsItem"
import { WbsType } from "./WbsType"
import { CostItem } from "./CostItem"
import { CostType } from "./CostType"
import { CostCenter } from "./CostCenter"
import { WbsLink } from "./WbsLink";
import { Formula } from "./Formula"
import { FormulaVariable } from "./FormulaVariable";
import { FormulaPass } from "./FormulaPass"
import { FormulaVariableValue } from "./FormulaVariableValue"
import { PassTable } from "./PassTable"
import { RepositoryById } from "./RepositoryById";

import { ViewUtils, ViewRecGroupType } from "../view/ViewUtils"
import { FieldUtils, FieldsLoader, FieldInfo } from "./FieldInfo"
import { ViewSortInfo } from "../view/ViewInfo"
import "common/extensions/ArrayExtensions";

export class EstimateItemBase extends EstimatingEntity {
    formulaId: number;

    itemCode: string;
    description: string;
    takeoffQuantity: number;
    takeoffQuantityAdjusted: number;
    takeoffQuantityMultiplier: number;
    takeoffUnit: string;
    totalUnitPrice: number;
    total: number;
}

export class EstimateItem extends EstimateItemBase {
    static typeId: string = "882D5518-811F-452C-A0BB-38BA25100409";
    static nameof = (name: keyof EstimateItem) => name;
    static typeDisplayName = "Estimate Item"; // nomenclature
    static serverRoute = "estimating/estimateitems";

    //private _keyWbsItem: WbsItem | undefined;
    private _formula: Formula | undefined;
	private _passTable: PassTable | undefined;
    public formulaPasses: RepositoryById<FormulaPass>;
    //public formulaVariableValues: RepositoryById<FormulaVariableValue>;

    wbsItemsByCode: Object;
    costItemsByCode: Object;
    costCentersByCode: Object;

    wbsItems: RepositoryById<WbsItem>;
    costItems: RepositoryById<CostItem>;
    costCenters: RepositoryById<CostCenter>;

    childItems: EstimateItem[];
    parentItems: EstimateItem[];

    costHistory: CostHistory;

    // TODO: This is experimental
    // if non-0 this is an assembly member
    parentItemId: number;

    // TODO: This is experimental
    // if non-0 this is an assembly header
    assemblyHeaderId: number;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, EstimateItem.typeId, id);

        this.initialize();
    }

    private initialize() {
        if (!this.costCentersByCode)
            this.costCentersByCode = {};

        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        if (!this.wbsItemsByCode)
            this.wbsItemsByCode = {};

        this.costItems = new RepositoryById<CostItem>(costItem => this.addCostItemByCode(costItem), costItem => this.removeCostItemByCode(costItem));
        this.wbsItems = new RepositoryById<WbsItem>(wbsItem => this.addWbsItemByCode(wbsItem), wbsItem => this.removeWbsItemByCode(wbsItem));
        this.costCenters = new RepositoryById<CostCenter>(costCenter => { }, costCenter => { });

        if (!this.formulaPasses)
        this.formulaPasses = new RepositoryById<FormulaPass>(fp => this.addFormulaPass(this, fp), undefined);

        //if (!this.formulaVariableValues)
        //this.formulaVariableValues = new RepositoryById<FormulaVariableValue>(fvv => this.addFormulaVariableValue(this, fvv), undefined);

		this._passTable = undefined;
        
        // TODO remove this once we have this sorted out in the correct place
        if (this.takeoffQuantityMultiplier == 0)
            this.takeoffQuantityMultiplier = 1;

        this.takeoffQuantityAdjusted = this.takeoffQuantity * this.takeoffQuantityMultiplier;

        if (this.order == 0)
            this.order = this.id;

    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): EstimateItem {
        let estimateItem = record as EstimateItem;
        let test = false;

        Object.setPrototypeOf(estimateItem, EstimateItem.prototype);

        if (estimate != undefined) {
            estimateItem.estimate = estimate;
            estimateItem.estimateId = estimate.id;
        }

        estimateItem.typeId = EstimateItem.typeId;
        estimateItem.groupType = ViewRecGroupType.None;

        estimateItem.initialize();

        return estimateItem;
    }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): EstimateItem {
        let defaultRec = EstimatingEntity.defaultRecord() as EstimateItem;

        Object.setPrototypeOf(defaultRec, EstimateItem.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.formulaId = 0;

        defaultRec.order = 0;

        defaultRec.itemCode = "";
        defaultRec.description = "";

        defaultRec.takeoffQuantity = 0;
        defaultRec.takeoffUnit = "";
        defaultRec.takeoffQuantityAdjusted = 0;
        defaultRec.takeoffQuantityMultiplier = 1;
        defaultRec.totalUnitPrice = 0;
        defaultRec.total = 0;

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(EstimateItem.defaultRecord());
    }

    // return a EstimateItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): EstimateItem {
        return EstimatingEntity.cloneFromDefaultKeys(this) as EstimateItem;
    }

    public thisTypeOfRecordHasOrderField(): boolean {
        return true;
    }

    getChildItems(): ViewRec[] {
        return this.childItems;
    }

    get hasChildItems(): boolean {
        return this.childItems != undefined ? this.childItems.length > 0 : false;
    }

    public get isIncomplete(): boolean {

        // EstimateItems can only be incomplete if they live in a Cost Library
        if (!(this.estimate && this.estimate.estimateItemsMustBeUnique))
            return false;

        const noItemCode = this.itemCode === undefined || this.itemCode === null || this.itemCode === "";
        //let noKeyWbsType = true;

        return noItemCode;
        /*
        if (! noItemCode) {
            if (this.keyWbsItem && !this.keyWbsItem.isUnassignedWbsItem)
                noKeyWbsType = false;
        }

        return noItemCode || noKeyWbsType;
        */
    }


    get typeDisplayName(): string {
        return EstimateItem.typeDisplayName;
    }

    get serverRoute(): string {
        return EstimateItem.serverRoute;
    }

    get displayCode(): string {
        //let wbsItem = this.keyWbsItem;
        let code = "";

        //if (wbsItem && wbsItem.wbsType)
        //    code += wbsItem.wbsType.wbsItemsHaveCodes ? wbsItem.code : wbsItem.name;

        //if (code.length > 0)
        //    code += ":"; // TODO: get a code separator from preferences

        code += this.itemCode;

        return code;
    }
    /*
    private get keyWbsItem(): WbsItem | undefined {
        if (!this._keyWbsItem) {
            if (this.estimate) {
                let wbsType = this.estimate.getKeyWbsType();
                if (wbsType) {
                    let wbsItem = this.getWbsItemByWbsType(wbsType);
                    if (wbsItem)
                        this._keyWbsItem = wbsItem;
                }
            }
        }

        return this._keyWbsItem;
    }
    */
    //resetKeyWbsItem() {
    //    this._keyWbsItem = undefined;
    //}

    static getWbsItemsByCodeFieldName(): string {
        return EstimateItem.nameof("wbsItemsByCode");
    }

    static getCostItemsByCodeFieldName(): string {
        return EstimateItem.nameof("costItemsByCode");
    }

    static composeCostItemFieldName(costItem: CostItem, fieldName: string) {
        if (costItem && costItem.costType)
            return EstimateItem.getCostItemsByCodeFieldName() + "." + costItem.costType.code + "." + fieldName;

        throw "Null costItem or costItem.costType";
    }

    static composeWbsItemFieldName(wbsItem: WbsItem, fieldName: string) {
        if (wbsItem && wbsItem.wbsType)
            return EstimateItem.getWbsItemsByCodeFieldName() + "." + wbsItem.wbsType.code + "." + fieldName;

        throw "Null wbsItem or wbsItem.wbsType";
    }

    // costItems on an estimateItem are not store in a repository, because
    // we need to be able to use field path notation e.g "costItems.Labor.total" where "Labor" is a costType code
    /*
    public enumerateCostItems(enumerator: (ci: CostItem) => void): void {
        for (let propCostType in this.costItemsByCode) {
            let costItem = this.costItemsByCode[propCostType];
            if (costItem)
                enumerator(costItem);
        }
    }
    */

    // wbsItemsByCode on an estimateItem are not store in a repository, because
    // we need to be able to use field path notation e.g "wbsItemsByCode.MinorSection.name" where "MinorSection" is a wbsType code
    /*
    public enumerateWbsItems(enumerator: (wi: WbsItem) => void): void {
        for (let propWbsTypeCode in this.wbsItemsByCode) {
            let wbsItem = this.wbsItemsByCode[propWbsTypeCode];
            if (wbsItem)
                enumerator(wbsItem);
        }
    }
    */

    // costItems on the estimateItem are not stored in a repository, so we have this available
    // if you need all the costItems.  There is an enumerator function as well.
    public getCostItemsAsArray(): Array<CostItem> {
        let array: Array<CostItem> = [];
        for (let propCostTypeCode in this.costItemsByCode) {
            let costItem = this.costItemsByCode[propCostTypeCode];
            if (costItem)
                array.push(costItem);
        }

        return array;
    }

    // wbsItemsByCode on the estimateItem are not stored in a repository, so we have this available
    // if you need all the wbsItems.  There is an enumerator function as well.
    public getWbsItemsAsArray(): Array<WbsItem> {
        let array: Array<WbsItem> = [];
        for (let propNameId in this.wbsItemsByCode) {
            let wbsItem = this.wbsItemsByCode[propNameId];
            array.push(wbsItem);
        }

        return array;
    }

    public getWbsItemByWbsType(wbsType: WbsType): WbsItem | undefined {
        for (let propWbsType in this.wbsItemsByCode) {
            let wbsItem = this.wbsItemsByCode[propWbsType] as WbsItem;
            if (wbsItem) {
                if (wbsItem.wbsTypeId == wbsType.id)
                    return wbsItem;
            }
        }

        return undefined;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        let dateText = new Date().toISOString();
        dateText = dateText.replace("T", " ");
        dateText = dateText.substr(0, dateText.indexOf("."));

        let description = "(new estimate item - " + dateText + ")"; // TODO: nomenclature
        return { fieldName: EstimateItem.nameof("description"), value: description };
    }

    public idChanged(idOriginal: number, idNew: number) {
        //let idOriginal = this.id;
        if (idNew != idOriginal) {
            if (this.estimate) {
                if (idOriginal)
                    this.estimate.estimateItems.removeById(idOriginal);

                this.costItems.forEach(costItem => {
                    if (costItem.itemId == idOriginal)
                        costItem.itemId = idNew;
                });

                this.formulaPasses.forEach(formulaPass => {
                    if (formulaPass.itemId == idOriginal)
                        formulaPass.itemId = idNew;
                });

                this.id = idNew;

                if (idNew)
                    this.estimate.estimateItems.add(this);

            }
        }
    }

    // items may or may not have uniqueness rules
    uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
        if ( ! this.estimate)
            return false;

        if (!this.estimate.estimateItemsMustBeUnique)
            return false;

        let isDefaultWbsItemField = false;
        let isItemCodeField = fieldName == EstimateItem.nameof("itemCode");
        let keyWbsType = this.estimate.getKeyWbsType();

        if (keyWbsType) {
            const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
            const defaultWbsItemField = wbsItemsDot + keyWbsType.code;
            isDefaultWbsItemField = fieldName === defaultWbsItemField;
        }

        if (!(isItemCodeField || isDefaultWbsItemField))
            return false;

        let itemCode = this.itemCode;
        if (isItemCodeField) {
            // no change made?
            if (itemCode == value)
                return false;

            itemCode = value;
        }

        let wbsItem = this.getFieldValue(fieldName) as WbsItem;
        if (isDefaultWbsItemField) {
            // no change made?
            if (wbsItem == value)
                return false;

            wbsItem = value;
        }

        let collision = false;

        let test = (estimateItem: EstimateItem): boolean => {
            if (estimateItem.id == this.id)
                return false;

            if (estimateItem.itemCode !== itemCode)
                return false;

            let wbsItemTest = estimateItem.getFieldValue(fieldName) as WbsItem;

            if (wbsItem.id !== wbsItemTest.id)
                return false;

            return true;
        }

        let allEstimateItems = this.estimate.estimateItems.getAll();
        collision = allEstimateItems.any(test);

        return collision;

    }

    //private getCostTypeFieldName(costType: CostType, costItemFieldName): string {
    //    const costItemsPropName = EstimateItem.getCostItemsFieldName();
    //    const name = costItemsPropName + "." + costType.code + "." + costItemFieldName;

    //    return name;
    //}

    // NOTE: undefined return means the fieldName is not a correct path to a wbsItem
    // whereas a null "wbsItem" member means it is a ref to a wbsItem but no
    // such wbsItem exists on the estimateItem
    public getWbsItemAndFieldName(fieldName: string): WbsItemAndFieldName | undefined {
        const wbsItemsPropName = EstimateItem.getWbsItemsByCodeFieldName();

        if (!fieldName.startsWith(wbsItemsPropName))
            return undefined;

        let parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] != wbsItemsPropName)
            return undefined;

        let wbsItem: WbsItem | undefined = undefined;
        if (this.wbsItemsByCode)
            wbsItem = this.wbsItemsByCode[parts[1]];

        return new WbsItemAndFieldName(wbsItem, parts[2]);
    }

    // break down a field name into the CostItem and its subfield
    public getCostItemAndFieldName(fieldName: string): CostItemAndFieldName | undefined {
        const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

        if (!fieldName.startsWith(costItemsPropName))
            return undefined;

        let parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] != costItemsPropName)
            return undefined;

        let costItem: CostItem | undefined = undefined;
        if (this.costItemsByCode)
            costItem = this.costItemsByCode[parts[1]];

        return new CostItemAndFieldName(costItem, parts[2]);
    }

    // break down a field name into the CostItem and CostType

    public getCostItemAndTypeFromFieldName(fieldName: string): CostItemAndCostType | undefined {
        const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

        if (!fieldName.startsWith(costItemsPropName))
            return undefined;

        let parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] != costItemsPropName)
            return undefined;

        if (this.estimate == undefined)
            return undefined;

        let costTypeCode = parts[1];
        let costType = this.estimate.getCostTypeByCode(costTypeCode);
        let costItem: CostItem | undefined = undefined;
        if (costType != undefined)
            costItem = this.costItemsByCode[costTypeCode] as CostItem;

        return new CostItemAndCostType(costType, costItem);
    }


    protected getCostTypeAndFieldName(fieldName: string): CostTypeAndFieldName | undefined {
        const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

        if (!fieldName.startsWith(costItemsPropName))
            return undefined;

        let parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] != costItemsPropName)
            return undefined;

        let costType: CostType | undefined = undefined;
        if (this.estimate) {
            let costTypeCode = parts[1];
            costType = this.estimate.getCostTypeByCode(costTypeCode);
        }

        return new CostTypeAndFieldName(costType, parts.length < 3 ? "" : parts[2]);
    }

    // create a costItem that will be a child of this estimateItem
    public createCostItem(costType: CostType | undefined): CostItem | undefined {
        if (costType == undefined || this.estimate == undefined)
            return undefined;

        let isGroupRow = this.groupType != ViewRecGroupType.None;
        let id = isGroupRow ? 0 : this.estimate.getNextNewRecordId();

        let costItem = new CostItem(this.estimateId, id);

        // wire up
        costItem.estimate = this.estimate;
        costItem.estimateId = this.estimate.id;

        costType.costItems.add(costItem);
        costItem.costTypeId = costType.id;
        costItem.costType = costType;

        costItem.estimateItem = this;
        costItem.itemId = this.id;

        this.costItems.add(costItem);

        if (!isGroupRow)
            this.estimate.newRecordCreated(costItem);

        return costItem;
    }

    public attachCostItem(costItem: CostItem) {
        if (this.estimate == undefined)
            return;

        if (costItem.costType == undefined)
            return;

        let costType = costItem.costType;

        // wire up
        costItem.estimate = this.estimate;
        costItem.estimateId = this.estimate.id;

        costType.costItems.add(costItem);
        costItem.costTypeId = costType.id;

        costItem.estimateItem = this;
        costItem.itemId = this.id;

        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        let key = costType.code;
        //if (costItem.costCenter)
        //    key += "/" + costItem.costCenter.code;

        this.costItemsByCode[key] = costItem;
    }

    forceTakeoffQuantityToOne(changeMethod: string): void {
        // force the takeoff qty to 1
        if (this.estimate != undefined) {
            if (this.takeoffQuantityMultiplier == 0 || this.takeoffQuantityMultiplier == undefined) {
                this.takeoffQuantityMultiplier = 1;
                // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
                // server, so we have to tell the server we did this
                this.estimate.fieldWasChanged(this, EstimateItem.nameof("takeoffQuantityMultiplier"), changeMethod);
            }

            this.takeoffQuantityAdjusted = 1;
            this.takeoffQuantity = this.takeoffQuantityAdjusted / this.takeoffQuantityMultiplier;
            // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
            // server, so we have to tell the server we did this
            this.estimate.fieldWasChanged(this, EstimateItem.nameof("takeoffQuantity"), changeMethod);
        }
    }


    // most of the actions here are mirrored on the server, we are doing them here so that the client
    // is as presponsive as possible.  There are are also things done here for the user of the spreadsheet
    // that may or may not be handled on the server, so for those things we explicitly send those changes
    // to the server
    recalcOnTotalChange(totalUnitPriceChanged: boolean): void {
        const changeMethod = "Recalculation"; // TODO: nomenclature

        if (this.estimate == undefined)
            throw "estimate item must be connected to an estimate";

        //const costItems = this.getCostItemsAsArray();
        let takeoffQuantityAdjusted = Object.defaultIfUndefined<number>(this.takeoffQuantityAdjusted, 0);

        // these fields are pain in the neck because we need to distribute changes to
        // all the costItems  
        const isUnitPrice = totalUnitPriceChanged;
        let totalsAbs = 0;
        let defaultCostItem: CostItem | undefined;
        let total = 0;

        // gather up the sum of totals for all the cost items
        this.costItems.forEach(costItem => {

            total = Object.defaultIfUndefined<number>(costItem.total, 0);

            if (costItem.costType != undefined && costItem.costType.isDefaultType) {
                defaultCostItem = costItem;
                //costItems.push(defaultCostItem);
            }

            totalsAbs += Math.abs(total);
        });

        let grand = Object.defaultIfUndefined<number>(isUnitPrice ? this.totalUnitPrice : this.total, 0);

        if (isUnitPrice)
            grand *= takeoffQuantityAdjusted;

        // special case if takeoff qty is 0 and the user entered a non-zero total or totalunitprice
        if (grand !== 0 && takeoffQuantityAdjusted === 0) {

            this.forceTakeoffQuantityToOne(changeMethod);
            takeoffQuantityAdjusted = this.takeoffQuantityAdjusted;
        }

        // if we had no totals on the cost items, we put all the new total into the default item.
        if (totalsAbs == 0) {

            // If we did not find the default cost item on this estimateItem, we need to make one
            if (defaultCostItem == undefined)
                defaultCostItem = this.createCostItem(this.estimate.getDefaultCostType());

            if (defaultCostItem != undefined) {
                defaultCostItem.total = grand;
                // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
                // server, so we have to tell the server we did this
                this.estimate.fieldWasChanged(defaultCostItem, CostItem.nameof("total"), changeMethod);
            }
        } else {
            // OK, we have some costs in the the costs items, so we can do a weighted distribution
            this.costItems.forEach(costItem => {
                let wasNonNumber = false;

                total = costItem.total;
                if (total == undefined) {
                    wasNonNumber = true;
                    total = 0;
                }

                let factor = total / totalsAbs;
                let newTotal = factor * grand;

                // don't bother setting an undefined to zero here
                if (!(newTotal === 0 && wasNonNumber)) {
                    costItem.total = newTotal;
                }
            });
        }

        // now fix up all the unitcosts on the costitems
        this.costItems.forEach(costItem => {
            let unitPrice = costItem.unitCost;
            let total = costItem.total;
            const wasNonNumber = (!unitPrice && unitPrice !== 0);

            if (takeoffQuantityAdjusted)
                unitPrice = total / takeoffQuantityAdjusted;
            else
                unitPrice = 0;

            if (!(unitPrice === 0 && wasNonNumber)) {
                costItem.unitCost = unitPrice;
            }
        });
    }

    public grandTotalChanged(delta: number): void {
        let wbsItems = this.getWbsItemsAsArray();

        wbsItems.forEach(wbsItem => {
            wbsItem.total += delta;
            wbsItem.recalcOnFieldChange(WbsItem.nameof("total")); //, wbsItem.total - delta, wbsItem.total);
        });
    }

    // The change has already been applied to the record, we just pass in the field that was changed.  As far as I can 
    // see, this is sufficent (and much easier).  If we discover at some point that we need to 
    // pass in an oldValue and newValue, then we will have to rework this
    public recalcOnFieldChange(fieldNameChanged: string): void {
        const isGroupRow = this instanceof EstimateItemGroupRow;
        let recalcGrandTotal = true;

        // lets see if it is a costItem field 
        let cifn = this.getCostItemAndFieldName(fieldNameChanged);
        if (cifn) {
            let costItem = cifn.costItem;
            if (costItem)
                costItem.recalcFromParentOnFieldChange(this, cifn.fieldName, "Recalculation", isGroupRow); // TODO: changemethod
        } else {
            // we have a non-costitem field
            let takeoffQuantity = Object.defaultIfUndefined<number>(this.takeoffQuantity, 0);
            let takeoffQuantityAdjusted = Object.defaultIfUndefined<number>(this.takeoffQuantityAdjusted, 0);
            let takeoffQuantityMultiplier = Object.defaultIfUndefined<number>(this.takeoffQuantityMultiplier, 1);
            //const costItems = this.getCostItemsAsArray();

            switch (fieldNameChanged) {
                case EstimateItem.nameof("takeoffQuantity"): {
                    this.takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;

                    this.costItems.forEach(costItem => {
                        costItem.recalcFromTakeoffQuantity(this.takeoffQuantityAdjusted, isGroupRow);
                    });
                    break;
                }

                case EstimateItem.nameof("takeoffQuantityAdjusted"): {
                    if (takeoffQuantityMultiplier)
                        this.takeoffQuantity = takeoffQuantityAdjusted / takeoffQuantityMultiplier;

                    this.costItems.forEach(costItem => {
                        costItem.recalcFromTakeoffQuantity(takeoffQuantityAdjusted, isGroupRow);
                    });
                    break;
                }

                case EstimateItem.nameof("takeoffQuantityMultiplier"): {
                    this.takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
                    this.costItems.forEach(costItem => {
                        costItem.recalcFromTakeoffQuantity(this.takeoffQuantityAdjusted, isGroupRow);
                    });
                    break;
                }

                case EstimateItem.nameof("takeoffUnit"): {
                    // TODO automatically convert to the new unit
                    break;
                }

                case EstimateItem.nameof("total"): {
                    // This is a complicated case
                    if (!isGroupRow)
                        this.recalcOnTotalChange(false);
                    else {
                        // TODO redistribution across items
                    }
                    break;
                }

                case EstimateItem.nameof("totalUnitPrice"): {
                    if (!isGroupRow)
                        this.recalcOnTotalChange(true);
                    else {
                        // TODO redistribution across items
                    }
                    break;
                }

                case EstimateItem.nameof("description"):
                case EstimateItem.nameof("itemCode"): {
                    recalcGrandTotal = false;
                    break;
                }

                default: {
                    // TODO add more fields
                    break;
                }
            }
        }

        if (recalcGrandTotal) {
            //const costItems = this.getCostItemsAsArray();
            let totalPre = Object.defaultIfUndefined<number>(this.total, 0);

            this.totalUnitPrice = 0;
            this.total = 0;
            this.costItems.forEach(costItem => {
                this.totalUnitPrice += Object.defaultIfUndefined<number>(costItem.unitCost, 0);
                this.total += Object.defaultIfUndefined<number>(costItem.total, 0);
            });

            if (this.total != totalPre)
                this.grandTotalChanged(this.total - totalPre);
        }
    }

    totalsComplete(): void {
        this.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"));
    }


    // This is a list of all the fields that total on estimateItems.  It gets built the first time
    // it is needed but is then cached as a static property on the class
    get totalingFields(): string[] {

        if (this.estimate)
            return this.estimate.estimateItemTotalsFieldNames;

        return [];
    }

    // copy the basic fields from an EstimateItem to this, but also clone connected cost items
    clone(copyFrom: EstimateItem): void {
        let costItemsFieldName = EstimateItem.getCostItemsByCodeFieldName();
        let wbsItemsFieldName = EstimateItem.getWbsItemsByCodeFieldName();
        let keys = this.defaultObjectKeys();

        for (let propName in copyFrom) {
            if (propName === costItemsFieldName) {
                let keysCostItem = Object.keys(CostItem.defaultRecord());

                if (this[propName] == undefined)
                    this[propName] = {};

                for (let tag in copyFrom[propName]) {
                    let costItemFrom: CostItem = copyFrom[propName][tag];
                    let costItemTo: CostItem | undefined = this[propName][tag];
                    if (costItemTo == undefined) {
                        costItemTo = this.createCostItem(costItemFrom.costType);
                        this[propName][tag] = costItemTo;
                    }

                    if (costItemTo) {
                        for (let costPropName of keysCostItem) {
                            costItemTo[costPropName] = costItemFrom[costPropName];
                        }
                    }
                }
            } else if (propName === wbsItemsFieldName) {
                //let keysWbsItem = Object.keys(WbsItem.defaultRecord());

                if (this[propName] == undefined)
                    this[propName] = {};

                // WbsItems are by reference, so we don't clone a copy
                for (let tag in copyFrom[propName]) {
                    let wbsItemFrom: WbsItem = copyFrom[propName][tag];
                    this[propName][tag] = wbsItemFrom;
                }
            } else if (keys.indexOf(propName) >= 0) {
                this[propName] = copyFrom[propName];
            }
        }
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        let allowed = true;

        if (! super.fieldChangeAllowed(fieldName))
            return false;

        if (this.estimate == undefined)
            return false;

        let isGroupRow = this.groupType !== ViewRecGroupType.None;

        if (isGroupRow) {
            // basic rule - cannot edit grandtotal
            allowed = (this.groupType !== ViewRecGroupType.GrandTotal);

            // TODO: expand this with rules that look at fieldName to decise if appropriate to edit.

        } else {
            let cifn = this.getCostItemAndFieldName(fieldName);
            if (cifn) {
                if (cifn.costItem)
                    allowed = cifn.costItem.fieldChangeAllowed(cifn.fieldName);
            }
        }

        return allowed;
    }

    // Is this the kind of field on a record that we want to always sort to the bottom because it is unassigned/empty/0?  
    // An example is a typical WbsType, that has a "(none)" wbsItem.  Any EstimateItem attached to the (none) wbsItem 
    // should sort to the bottom of the view
    isUnassignedField(fieldName: string): boolean {
        let wifn = this.getWbsItemAndFieldName(fieldName);

        if (wifn &&
            (!wifn.wbsItem || wifn.wbsItem.isUnassignedWbsItem) &&
            (wifn.fieldName == WbsItem.nameof("name") || wifn.fieldName == WbsItem.nameof("code"))) {
            return true;
        }

        return false;
    }

    public setFieldValue(fieldName: string, value: any): any {

        // things work more smoothly if the record has real costItem before we set a prop on the costItem.  It would
        // work without it, but the object that was created would not be a true costItem
        let cict = this.getCostItemAndTypeFromFieldName(fieldName);
        if (cict) {
            if (!cict.costType)
                return undefined;

            if ( !cict.costItem)
                this.createCostItem(cict.costType);
        }

        return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
    }

    public getFieldValue(fieldName: string): any {
        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);

        return value;
    }

    public copyFieldValue(entityFrom: EstimatingEntity, fieldName: string): any {

        // when copying estItems's wbsItem fields, since wbsItem's are by ref, we just copy the ref, not the field
        const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
        if (fieldName.startsWith(wbsItemsDot)) {
            const parts = fieldName.split(".");
            fieldName = wbsItemsDot + parts[1];
        }

        const value = FieldUtils.getValueFromPropertyPath(entityFrom, fieldName);
        if (typeof value == "undefined")
            return value;

        return this.setFieldValue(fieldName, value);
    }

    public fieldChangeRequiresRecalc(fieldName: string): boolean {

        if (fieldName == EstimateItem.nameof("description") || fieldName == EstimateItem.nameof("itemCode"))
            return false;

        return true;
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        // there is a cached verions of this on the estimate
        if (this.estimate)
            return this.estimate.estimateItemFieldInfos;

        return FieldsLoader.getEstimateItemFieldInfos(this.estimate);
    }

    // is the given field on this item in the incomplete state
    isFieldIncomplete(fieldName: string): boolean {
        if (fieldName === EstimateItem.nameof("itemCode")) {
            if (this.isIncomplete) {
                if (!this.itemCode)
                    return true;
            }
        } //else if (this.estimate && fieldName == this.estimate.keyWbsTypeFieldName) {
        //    if (this.isIncomplete) {
        //        if (!this.keyWbsItem || this.keyWbsItem.isUnassignedWbsItem)
        //            return true;
        //    }
        //}

        return false;
    }
    /*
    setFormula(formula: Formula | undefined) {
        this.formula = formula;
        if (formula)
            this.formulaId = formula.id;
        else
            this.formulaId  = 0;
    }
    */

    set formula(value: Formula | undefined) {
        this._formula = value;
        this.formulaId = value ? value.id : 0;
    }

    get formula(): Formula | undefined {
        return this._formula;
    }

    set passTable(passTable: PassTable | undefined) {
        this._passTable = passTable;
    }

    get passTable(): PassTable | undefined {
        return this._passTable;
    }

 
    private addFormulaPass(estimateItem: EstimateItem, formulaPass: FormulaPass) {
        formulaPass.estimateItem = estimateItem;
        formulaPass.itemId = formulaPass.estimateItem.id;
        formulaPass.estimate = estimateItem.estimate;
        if (formulaPass.estimate)
            formulaPass.estimateId = formulaPass.estimate.id;
    }

    private addFormulaVariableValue(estimateItem: EstimateItem, formulaVariableValue: FormulaVariableValue) {
        //formulaVariableValue.estimateItem = estimateItem;
        //formulaVariableValue.itemId = formulaPass.estimateItem.id;
        formulaVariableValue.estimate = estimateItem.estimate;
        if (formulaVariableValue.estimate)
            formulaVariableValue.estimateId = formulaVariableValue.estimate.id;
    }

    //private addCostItem(costItem: CostItem) {
    //    this.addCostItemByCode(costItem);
    //}

    private addCostItemByCode(costItem: CostItem) {
        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        costItem.estimateItem = this;
        if (costItem.costType)
            this.costItemsByCode[costItem.costType.code] = costItem;
    }

    public removeCostItemByCode(costItem: CostItem) {
        if (costItem.costType != undefined) {
            let code = costItem.costType.code;
            if (code) {
                if (costItem.estimateItem != undefined &&
                    costItem.estimateItem.costItemsByCode[code] != undefined) {
                    delete costItem.estimateItem.costItemsByCode[code];
                }
            }
        }
    }

    private addWbsItemByCode(wbsItem: WbsItem) {
        if (!this.wbsItemsByCode)
            this.wbsItemsByCode = {};

        if (wbsItem.wbsType && wbsItem.wbsType.code)
            this.wbsItemsByCode[wbsItem.wbsType.code] = wbsItem;
    }

    public removeWbsItemByCode(wbsItem: WbsItem) {
        if (wbsItem.wbsType != undefined) {
            let code = wbsItem.wbsType.code;
            if (code && this.wbsItemsByCode && this.wbsItemsByCode[code]) {
                if (wbsItem.isUnassignedWbsItem)
                    delete this.wbsItemsByCode[code]; // don't really expect this to happen
                else
                    this.wbsItemsByCode[code] = wbsItem.wbsType.unassignedWbsItem;
            }
        }
    }

    assignWbsItem(wbsItem: WbsItem) {
        if (this.estimate && wbsItem && wbsItem.wbsType) {
            let oldWbsItem = this.getWbsItemByWbsType(wbsItem.wbsType);
            let newWbsItem = this.estimate.wbsItems.getById(wbsItem.id);
            if (oldWbsItem && oldWbsItem.id) {
                const oldWbsLink: WbsLink = new WbsLink(this.estimate.id, this.id, oldWbsItem.id);
                if (oldWbsLink.wbsId) {
                    //TODO: Delete this link
                }
            }

            if (newWbsItem && newWbsItem.id) {
                const newWbsLink: WbsLink = new WbsLink(this.estimate.id, this.id, newWbsItem.id);
                if (newWbsLink.wbsId) {
                    this.estimate.addItemToDbEstimate.addNewItem(newWbsLink);
                }
            }

            if (oldWbsItem)
                this.wbsItems.removeById(oldWbsItem.id);

            // TODO: decide what to do on failure of above
            if (newWbsItem)
                this.wbsItems.add(newWbsItem);
        }
    }

    // this is the equivalent of IsLaborItem(), IsMaterialItem(), etc, but called with cost type code arg 
    public itemIsOfCostType(costTypeOrCode: string | CostType): boolean {

        if (this.costItemsByCode == undefined)
            return false;

        let code = "";
        if (costTypeOrCode instanceof CostType) {
            let costType = costTypeOrCode as CostType;
            code = costType.code;
        } else if (typeof costTypeOrCode == "string") {
            code = costTypeOrCode;
        }

        if (code === undefined || code === "")
            return false;

        let costItem: CostItem = this.costItemsByCode[code]; 
        if (costItem == undefined || !(costItem instanceof CostItem))
            return false;

        // it is not really enough that the costItem exists, it needs to have the minimum set of fields filled in.
        return costItem.isCostItemFilledIn();
    }
}

export class CostHistoryItem {
    percentage: number;
    amount: number;
    recommendation: number;
}

export class CostItemAndFieldName {
    costItem: CostItem | undefined;
    fieldName: string;

    constructor(costItem: CostItem | undefined, fieldName: string) {
        this.costItem = costItem;
        this.fieldName = fieldName;
    }
}

export class CostTypeAndFieldName {
    costType: CostType | undefined;
    fieldName: string;

    constructor(costType: CostType | undefined, fieldName: string) {
        this.costType = costType;
        this.fieldName = fieldName;
    }
}

export class CostItemAndCostType {
    costItem: CostItem | undefined;
    costType: CostType | undefined;

    constructor(costType: CostType | undefined, costItem: CostItem | undefined) {
        this.costItem = costItem;
        this.costType = costType;
    }
}

export class WbsItemAndFieldName {
    wbsItem: WbsItem | undefined;
    fieldName: string;

    constructor(wbsItem: WbsItem | undefined, fieldName: string) {
        this.wbsItem = wbsItem;
        this.fieldName = fieldName;
    }
}

export class CostHistory {
    items: { [key: string]: CostHistoryItem };
}

// This is a GroupRow version of an estimateitem whereby the takeofffQty and unit are acquired from elsewhere (wbsitems, sort-specific qtys etc.)
export class EstimateItemGroupRow extends EstimateItem {
    private _takeoffQuantity: number;
    private _takeoffUnit: string;
    
    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, id);
        this._takeoffQuantity = 0;
        this._takeoffUnit = "";
    }

    private getSortWbsItem(): WbsItem | undefined {
        if (this.sorts && this.level < this.sorts.length) {
            let sort = this.sorts[this.level];

            let wifn = this.getWbsItemAndFieldName(sort.fieldName);

            // TODO: sort-specific qty
            if (wifn)
                return wifn.wbsItem;
        }

        return undefined;
    }

    get takeoffQuantity(): number
    {
        let quantity = this._takeoffQuantity;

        if (this.groupType == ViewRecGroupType.GrandTotal) {
            if (this.estimate && this.estimate.info)
                quantity = this.estimate.info.jobSize;
        } else if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {

            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                quantity = wbsItem.quantity;
            }
        }

        return quantity;
    }

    set takeoffQuantity(value: number) {
        if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {
            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                wbsItem.quantity = value;
            }
        }

        this._takeoffQuantity = value;
    }

    get takeoffQuantityAdjusted(): number {
        return this.takeoffQuantity;
    }

    set takeoffQuantityAdjusted(value: number) {
        this.takeoffQuantity = value;
    }

    get takeoffQuantityMultiplier(): number {
        return 1;
    }

    set takeoffQuantityMultiplier(value: number) {
        // TODO do we allow this?
    }

    get takeoffUnit(): string {
        let unit = this._takeoffUnit;

        if (this.groupType == ViewRecGroupType.GrandTotal) {
            if (this.estimate && this.estimate.info)
                unit = this.estimate.info.jobUnit;
        } else if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {

            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                unit = wbsItem.unit;
            }
        }

        return unit;
    }

    set takeoffUnit(value: string) {
        if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {
            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                wbsItem.unit = value;
            }
        }

        this._takeoffUnit = value;
    }

    totalsComplete(): void {
        this.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"));
    }

    getFieldValue(fieldName: string): any {
        let viewSortInfo = this.sorts as ViewSortInfo[];

        fieldName = ViewUtils.getOverrideFieldName(this, fieldName, viewSortInfo); 

        let cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            let costItem = cifn.costItem;
            if (costItem) {
                let takeoffQuantity = this.takeoffQuantityAdjusted;
                let value = 0;

                if (!takeoffQuantity)
                    takeoffQuantity = 0;

                switch (cifn.fieldName) {

                    case CostItem.nameof("conversion"): {
                        if (takeoffQuantity)
                            value = costItem.quantity / takeoffQuantity;

                        return value;
                    }

                    case CostItem.nameof("unitCost"): {
                        if (takeoffQuantity)
                            value = costItem.total / takeoffQuantity;

                        return value;
                    }

                    default: {
                        // TODO
                        break;
                    }
                }
            }
        }

        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);

        return value;
    }
}
