import { EstimatingEntity } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { WbsItem } from './WbsItem';
import { CostType } from './CostType';
import { CostCenter } from './CostCenter';
import { ViewRecGroupType } from '../view/ViewUtils';
import { FieldsLoader, FieldInfo } from './FieldInfo'


export enum AdjustmentMethod {
    None = 0,
    Multiply = 1,
    MarkupPercent = 2,
    MarkupAmount = 3,
    DiscountPercent = 4,
    DiscountAmount = 5,
    MarginPercent = 6,
}


export class CostItemBase extends EstimatingEntity {
    // id is now is part of base class EstimatingEntity
    //id: number; //primary key
    itemId: number;
    costTypeId: number;
    costCenterId: number;
    jobCostCategoryId: number;

    code: string;
    conversion: number;
    conversionMethod: number;
    conversionAdjusted: number;
    quantity: number;
    quantityAdjustment: number;
    quantityAdjustmentMethod: number;
    quantityAdjusted: number;
    unit: string;
    rate: number;
    costAdjustment: number;
    costAdjustmentMethod: number;
    rateAdjusted: number;
    unitCost: number;
    total: number;
    unitCostAdjusted: number;
    totalAdjusted: number;

}

export class CostItem extends CostItemBase {
    static typeId: string = "A274E27F-8A9D-4CE4-9DE1-1BD48315668F";
    static nameof = (name: keyof CostItem) => name;
    static typeDisplayName = "Cost Item"; // TODO: nomenclature
    static serverRoute = "estimating/estimatecosts";

    // these are connected when all the records have been downloaded from server
    public estimateItem: EstimateItem;
    public costType: CostType | undefined;
    public costCenter: CostCenter | undefined;
    public estimate: Estimate;
    public jobCostCategoryWbsItem: WbsItem | undefined;

    constructor(estimateOrEstimateId: number | Estimate, id: number = 0) {
        super(estimateOrEstimateId, CostItem.typeId, id);

        this.initialize();
    }

    private initialize() {
        if (this.order == 0)
            this.order = this.id;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): CostItem {
        let costItem = record as CostItem;

        Object.setPrototypeOf(costItem, CostItem.prototype);

        if (estimate != undefined) {
            costItem.estimate = estimate;
            costItem.estimateId = estimate.id;
        }

        costItem.typeId = CostItem.typeId;
        costItem.groupType = ViewRecGroupType.None;

        costItem.initialize();

        return costItem;
    }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): CostItem {
        let defaultRec = EstimatingEntity.defaultRecord() as CostItem;

        Object.setPrototypeOf(defaultRec, CostItem.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;
        defaultRec.itemId = 0;
        defaultRec.costTypeId = 0;
        defaultRec.jobCostCategoryId = 0;
        defaultRec.code = "";

        defaultRec.conversion = 0;
        defaultRec.conversionMethod = 0;
        defaultRec.conversionAdjusted = 0;
        defaultRec.quantity = 0;
        defaultRec.quantityAdjustment = 0;
        defaultRec.quantityAdjustmentMethod = 0;
        defaultRec.quantityAdjusted = 0;

        defaultRec.unit = "";

        defaultRec.rate = 0;
        defaultRec.costAdjustment = 0;
        defaultRec.costAdjustmentMethod = 0;
        defaultRec.rateAdjusted = 0;
        defaultRec.unitCost = 0;
        defaultRec.total = 0;
        defaultRec.unitCostAdjusted = 0;
        defaultRec.total = 0;
        defaultRec.totalAdjusted = 0;

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(CostItem.defaultRecord());
    }

    // return a CostItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): CostItem {
        return EstimatingEntity.cloneFromDefaultKeys(this) as CostItem;
    }

    get typeDisplayName(): string {
        return CostItem.typeDisplayName;
    }

    get serverRoute(): string {
        return CostItem.serverRoute;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    } 

    public idChanged(idOriginal: number, idNew: number) {
        if (idNew !== idOriginal) {
            if (this.estimate) {

                let costType = this.costType;
                if (!costType && this.costTypeId)
                    costType = this.costType = this.estimate.costTypes.getById(this.costTypeId);

                if (costType)
                    costType.costItems.removeById(idOriginal);

                this.id = idNew;

                if (costType)
                    costType.costItems.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
        return false;
        // user does not have editable access to the code field or itemId field, so we do not really have to worry about this,
        // but putting this commenetd out code here if that ever changes for consistency
/*
        if (!this.costType)
            return false;

        let allCostItems = this.costType.getCostItemsAsArray();

        const nameof = <T>(name: keyof T) => name;
        let isCodeField = fieldName == nameof<CostItem>("code");
        let isItemIdField = fieldName == nameof<CostItem>("itemId");

        if ( ! (isCodeField || isItemIdField))
            return false;

        let code = this.code;
        if (isCodeField) {
            if (code == value || value == "")
                return false;
            code = value;
        }

        let itemId = this.itemId;
        if (isItemIdField) {
            if (itemId == value)
                return false;
            itemId = value;
        }

        let test = (costItem: CostItem): boolean => {
            return costItem.id !== this.id && costItem.code == code && costItem.itemId == itemId;
        };

        let collision = allCostItems.any(test);

        return collision;
        */
    }

    recalcFromTakeoffQuantity(takeoffQuantityAdjusted: number, isGroupRow: boolean) {

        if (! isGroupRow) {
            let unitCost = Object.defaultIfUndefined<number>(this.unitCost, 0);
            let unitCostAdjusted = Object.defaultIfUndefined<number>(this.unitCostAdjusted, 0);
            let conversion = Object.defaultIfUndefined<number>(this.conversion, 0);
            let conversionAdjusted = Object.defaultIfUndefined<number>(this.conversionAdjusted, 0);

            this.total = unitCost * takeoffQuantityAdjusted;
            this.totalAdjusted = unitCostAdjusted * takeoffQuantityAdjusted;
            this.quantity = conversion * takeoffQuantityAdjusted;
            this.quantityAdjusted = conversionAdjusted * takeoffQuantityAdjusted;
        } else { // group row are the inverse - the totals are locked down so we back-calc 
            let total = Object.defaultIfUndefined<number>(this.total, 0);
            let totalAdjusted = Object.defaultIfUndefined<number>(this.totalAdjusted, 0);
            let quantity = Object.defaultIfUndefined<number>(this.quantity, 0);
            let quantityAdjusted = Object.defaultIfUndefined<number>(this.quantityAdjusted, 0);

            if (takeoffQuantityAdjusted) {
                this.unitCost = total / takeoffQuantityAdjusted;
                this.unitCostAdjusted = totalAdjusted / takeoffQuantityAdjusted;
                this.conversion = quantity / takeoffQuantityAdjusted;
                this.conversionAdjusted = quantityAdjusted / takeoffQuantityAdjusted;
            } else {
                this.unitCost = 0;
                this.unitCostAdjusted = 0;
                this.conversion = 0;
                this.conversionAdjusted = 0;
            }
        }
    }

    recalcGroupRowOnFieldNameChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string): boolean {
        const nameof = <T>(name: keyof T) => name;

        // TODO: this is the case where a user types directly into a heading row and we infer their intent to impact all items
        // in the section that this heading governs.  So if they type into teh Labor Total, we understand that they want 
        // us to take the change in Labor Total they just made and distribute that proportionally accross all the items so that 
        // when we retotal all those items, the Labor Total in that heading will add up to what they just typed in


        return false;
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;

        switch (fieldName) {
            case CostItem.nameof("costAdjustment"):
            {
                if (this.costAdjustmentMethod == AdjustmentMethod.MarginPercent && this.costAdjustment >= 100)
                    return false; //not allowed

                break;
            }

            case CostItem.nameof("quantityAdjustment"):
            {
                if (this.quantityAdjustmentMethod == AdjustmentMethod.MarginPercent && this.quantityAdjustment >= 100)
                    return false; //not allowed

                break;
            }

            case CostItem.nameof("quantityAdjusted"):
            case CostItem.nameof("quantity"):
            case CostItem.nameof("total"):
            case CostItem.nameof("totalAdjusted"):
            {
                // TODO: we will allow this and set takeoffQuantityAdjusted to 1 where appropriate
                //if (this.estimateItem && this.estimateItem.takeoffQuantityAdjusted == 0)
                //    return false;

                break;
            }
        }

        return true;
    }

    recalcFromParentOnFieldChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string, isGroupRow: boolean): boolean {

        if (isGroupRow)
            return this.recalcGroupRowOnFieldNameChange(estimateItem, fieldName, changeMethod);

        return this.recalcCostItemValueChange(estimateItem, fieldName, changeMethod);
    }

    public recalcOnFieldChange(fieldNameChanged: string): void {
        // this is really meant for when the record is in a grid, which will likely not be the case for costItems
        // but maybe someday it will be
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getCostItemFieldInfos(this.estimate, this.costType);
    }

    // This code was copied over from the server and converted to TypeScript.  Aditionally, this code
    // presumes the field has already been changed and thus this method does not receive the new 
    // value to apply.  Also
    public recalcCostItemValueChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string): boolean {
        let takeoffQuantityAdjusted = Object.defaultIfUndefined<number>(estimateItem.takeoffQuantityAdjusted, 0);

        //let costItem = this;
        //let valueAfter;
        //let valueBefore;
        //let needTotalsPageRecalc = false;

        //if (fieldName == nameof<CostItem>("unit") || fieldName == nameof<CostItem>("code"))
        //    value = Object.defaultIfUndefined<string>(value, "");
        //else
        //    value = Object.defaultIfUndefined<number>(value, 0);


        switch (fieldName) {
            case CostItem.nameof("rate"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.rate, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.rate = value;
                this.rateAdjusted = this.calculateAdjustedCostFromBase(this.rate);
                this.unitCost = this.rate * Object.defaultIfUndefined<number>(this.conversionAdjusted, 0);
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;

                break;
            }

            case CostItem.nameof("rateAdjusted"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.rateAdjusted, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.rateAdjusted = value;
                this.rate = this.calculateBaseCostFromAdjusted(this.rateAdjusted);
                this.unitCost = this.rate * this.conversionAdjusted;
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                break;
            }

            case CostItem.nameof("conversion"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.conversion, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.conversion = value;
                this.conversionAdjusted = this.calculateAdjustedQuantityFromBase(this.conversion);
                this.quantity = takeoffQuantityAdjusted * this.conversion;
                this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.unitCost = this.rate * this.conversionAdjusted;
                    this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                    this.total = takeoffQuantityAdjusted * this.unitCost;
                    this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                }

                break;
            }

            case CostItem.nameof("conversionAdjusted"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.conversionAdjusted, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.conversionAdjusted = value;
                this.conversion = this.calculateBaseQuantityFromAdjusted(this.conversionAdjusted);
                this.quantity = takeoffQuantityAdjusted * this.conversion;
                this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.unitCost = this.rate * this.conversionAdjusted;
                    this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                    this.total = takeoffQuantityAdjusted * this.unitCost;
                    this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                }

                break;
            }

            case CostItem.nameof("costAdjustment"):
            {
                //let costAdjustment = value;
                let costAdjustment = this.costAdjustment;

                // this should be handled elesewhere to prevent us from ever getting here
                if (this.costAdjustmentMethod == AdjustmentMethod.MarginPercent && costAdjustment >= 100)
                    return false; //not allowed

                //valueBefore = Object.defaultIfUndefined<number>(this.costAdjustment, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                this.costAdjustment = costAdjustment;
                this.rateAdjusted = this.calculateAdjustedCostFromBase(this.rate);
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;

                break;
            }

            case CostItem.nameof("costAdjustmentMethod"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.costAdjustmentMethod, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;
                //let costAdjustmentMethod = value;

                let costAdjustmentMethod = this.costAdjustmentMethod;
                // this should be handled elesewhere to prevent us from ever getting here
                if (costAdjustmentMethod == AdjustmentMethod.MarginPercent && this.costAdjustment >= 100) {
                    this.costAdjustment = 0;
                    //needTotalsPageRecalc = true;
                }

                //this.costAdjustmentMethod = value;
                this.rateAdjusted = this.calculateAdjustedCostFromBase(this.rate);
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                break;
            }

            case CostItem.nameof("quantity"):
            {
                if (takeoffQuantityAdjusted == 0) {
                    estimateItem.forceTakeoffQuantityToOne(changeMethod);
                    takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                }

                // this should be handled elsewhere to prevent us from ever getting here
                if (takeoffQuantityAdjusted == 0)
                    return false;

                //valueBefore = Object.defaultIfUndefined<number>(this.quantity, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.quantity = value;
                this.conversion = this.quantity / takeoffQuantityAdjusted;
                this.conversionAdjusted = this.calculateAdjustedQuantityFromBase(this.conversion);
                this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.unitCost = this.rate * this.conversionAdjusted;
                    this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                    this.total = takeoffQuantityAdjusted * this.unitCost;
                    this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                }

                break;
            }

            case CostItem.nameof("quantityAdjusted"):
            {
                if (takeoffQuantityAdjusted == 0) {
                    estimateItem.forceTakeoffQuantityToOne(changeMethod);
                    takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                }

                // this should be handled elesewhere to prevent us from ever getting here
                if (takeoffQuantityAdjusted == 0)
                    return false;

                //valueBefore = Object.defaultIfUndefined<number>(this.quantityAdjusted, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.quantityAdjusted = value;
                this.conversionAdjusted = this.quantityAdjusted / takeoffQuantityAdjusted;
                this.conversion = this.calculateBaseQuantityFromAdjusted(this.conversionAdjusted);
                this.quantity = takeoffQuantityAdjusted * this.conversion;
                if (this.rate != 0 && this.rate != undefined) {
                    this.unitCost = this.rate * this.conversionAdjusted;
                    this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                    this.total = takeoffQuantityAdjusted * this.unitCost;
                    this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                }
                break;
            }

            case CostItem.nameof("quantityAdjustment"):
            {
                //let quantityAdjustment = value;
                let quantityAdjustment = this.quantityAdjustment;

                // this should be handled elesewhere to prevent us from ever getting here
                if (this.quantityAdjustmentMethod == AdjustmentMethod.MarginPercent && quantityAdjustment >= 100)
                    return false; //not allowed

                //valueBefore = Object.defaultIfUndefined<number>(this.quantityAdjustment, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                this.quantityAdjustment = quantityAdjustment;
                this.conversionAdjusted = this.calculateAdjustedQuantityFromBase(this.conversion);
                this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.unitCost = this.rate * this.conversionAdjusted;
                    this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                    this.total = takeoffQuantityAdjusted * this.unitCost;
                    this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                }
                break;
            }

            case CostItem.nameof("quantityAdjustmentMethod"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.quantityAdjustmentMethod, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //let quantityAdjustmentMethod = value;
                let quantityAdjustmentMethod = this.quantityAdjustmentMethod;

                if (quantityAdjustmentMethod == AdjustmentMethod.MarginPercent && this.quantityAdjustment >= 100) {
                    //needTotalsPageRecalc = true;
                    this.quantityAdjustment = 0;
                }

                this.quantityAdjustmentMethod = quantityAdjustmentMethod;
                this.conversionAdjusted = this.calculateAdjustedQuantityFromBase(this.conversion);
                this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.unitCost = this.rate * this.conversionAdjusted;
                    this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                    this.total = takeoffQuantityAdjusted * this.unitCost;
                    this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                }
                break;
            }

            case CostItem.nameof("total"):
            {
                if (takeoffQuantityAdjusted == 0) {
                    estimateItem.forceTakeoffQuantityToOne(changeMethod);
                    takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                }

                // this should be handled elesewhere to prevent us from ever getting here
                if (takeoffQuantityAdjusted == 0)
                    return false;

                //valueBefore = Object.defaultIfUndefined<number>(this.total, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.total = value;
                this.unitCost = this.total / takeoffQuantityAdjusted;
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                if (this.rate != 0 &&
                    this.rate != undefined &&
                    this.conversionAdjusted != 0 &&
                    this.conversionAdjusted != undefined) {
                    this.conversionAdjusted = this.unitCost / this.rate;
                    this.conversion = this.calculateBaseQuantityFromAdjusted(this.conversionAdjusted);
                    this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                    this.quantity = takeoffQuantityAdjusted * this.conversion;
                }
                break;
            }

            case CostItem.nameof("totalAdjusted"):
            {
                // this should be handled elesewhere to prevent us from ever getting here
                if (takeoffQuantityAdjusted == 0)
                    return false;

                //valueBefore = Object.defaultIfUndefined<number>(this.totalAdjusted, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.totalAdjusted = value;
                this.unitCostAdjusted = this.totalAdjusted / takeoffQuantityAdjusted;
                this.unitCost = this.calculateBaseCostFromAdjusted(this.unitCostAdjusted);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                if (this.rate != 0 &&
                    this.rate != undefined &&
                    this.conversionAdjusted != 0 &&
                    this.conversionAdjusted != undefined) {
                    this.conversionAdjusted = this.unitCost / this.rate;
                    this.conversion = this.calculateBaseQuantityFromAdjusted(this.conversionAdjusted);
                    this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                    this.quantity = takeoffQuantityAdjusted * this.conversion;
                }
                break;
            }

            case CostItem.nameof("code"):
            {
                //valueBefore = this.code;
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.code = value;
                //todo: labor/equipment/material tables!
                break;
            }

            case CostItem.nameof("unit"):
            {
                //valueBefore = this.unit;
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.unit = value;
                // todo: maybe calculate conversion, quantity, rate, based on this unit change
                // Labor and equipment for example, if change hours to days, if we know the hours per day
                // we could calculate.
                // For material, if the existing unit type is the same as the one being changed to, we could calculate,
                // but the calculation wouldn't always be what the user wants.

                break;
            }

            case CostItem.nameof("unitCost"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.unitCost, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.unitCost = value;
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.conversionAdjusted = this.unitCost / this.rate;
                    this.conversion = this.calculateBaseQuantityFromAdjusted(this.conversionAdjusted);
                    this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                    this.quantity = takeoffQuantityAdjusted * this.conversion;
                }
                break;
            }

            case CostItem.nameof("unitCostAdjusted"):
            {
                //valueBefore = Object.defaultIfUndefined<number>(this.unitCostAdjusted, 0);
                //valueAfter = value;
                //needTotalsPageRecalc = valueBefore != valueAfter;

                //this.unitCost = value;
                this.unitCostAdjusted = this.calculateAdjustedCostFromBase(this.unitCost);
                this.total = takeoffQuantityAdjusted * this.unitCost;
                this.totalAdjusted = takeoffQuantityAdjusted * this.unitCostAdjusted;
                if (this.rate != 0 && this.rate != undefined) {
                    this.conversionAdjusted = this.unitCost / this.rate;
                    this.conversion = this.calculateBaseQuantityFromAdjusted(this.conversionAdjusted);
                    this.quantityAdjusted = takeoffQuantityAdjusted * this.conversionAdjusted;
                    this.quantity = takeoffQuantityAdjusted * this.conversion;
                }
                break;
            }

            default:
                return false;

        }

        return true;
    }

    public calculateAdjustedCostFromBase(baseValue: number): number {
        return this.calculateAdjustedFromBase(baseValue, this.costAdjustment, this.costAdjustmentMethod);
    }

    public calculateAdjustedQuantityFromBase(baseValue: number): number {
        return this.calculateAdjustedFromBase(baseValue, this.quantityAdjustment, this.quantityAdjustmentMethod);
    }

    public calculateAdjustedFromBase(baseValue: number, adjustment: number, method: AdjustmentMethod): number {
        baseValue = Object.defaultIfUndefined<number>(baseValue, 0);
        adjustment = Object.defaultIfUndefined<number>(adjustment, 0);
        method = Object.defaultIfUndefined<number>(method, AdjustmentMethod.None);

        let adjustedValue = baseValue; //the default is no adjustment

        switch (method) {
        case AdjustmentMethod.Multiply:
            adjustedValue = baseValue * (adjustment == 0 ? 1 : adjustment);
            break;

        case AdjustmentMethod.MarkupPercent:
            adjustedValue = baseValue * 1 + adjustment / 100;
            break;

        case AdjustmentMethod.MarkupAmount:
            adjustedValue = baseValue + adjustment;
            break;

        case AdjustmentMethod.DiscountPercent:
            adjustedValue = baseValue * 1 - adjustment / 100;
            break;

        case AdjustmentMethod.DiscountAmount:
            adjustedValue = baseValue - adjustment;
            break;

        case AdjustmentMethod.MarginPercent:
            if (adjustment < 100)
                adjustedValue = baseValue / (1 - adjustment / 100);
            break;
        }

        return adjustedValue;
    }

    public calculateBaseCostFromAdjusted(adjustedValue: number): number {
        return this.calculateBaseFromAdjusted(adjustedValue, this.costAdjustment, this.costAdjustmentMethod);
    }

    public calculateBaseQuantityFromAdjusted(adjustedValue: number): number {
        return this.calculateBaseFromAdjusted(adjustedValue, this.quantityAdjustment, this.quantityAdjustmentMethod);
    }

    public calculateBaseFromAdjusted(adjustedValue: number, adjustment: number, method: AdjustmentMethod): number {
        adjustedValue = Object.defaultIfUndefined<number>(adjustedValue, 0);
        adjustment = Object.defaultIfUndefined<number>(adjustment, 0);
        method = Object.defaultIfUndefined<number>(method, AdjustmentMethod.None);

        let baseValue = adjustedValue; //the default is no adjustment

        switch (method) {
        case AdjustmentMethod.Multiply:
            baseValue = adjustedValue / (adjustment == 0 ? 1 : adjustment);
            break;

        case AdjustmentMethod.MarkupPercent:
            if (1 + adjustment / 100 != 0)
                baseValue = adjustedValue / (1 + adjustment / 100);
            break;

        case AdjustmentMethod.MarkupAmount:
            baseValue = adjustedValue - adjustment;
            break;

        case AdjustmentMethod.DiscountPercent:
            if (1 - adjustment / 100 != 0)
                baseValue = adjustedValue / (1 - adjustment / 100);
            break;

        case AdjustmentMethod.DiscountAmount:
            baseValue = adjustedValue + adjustment;
            break;

        case AdjustmentMethod.MarginPercent:
            baseValue = adjustedValue * (1 - adjustment / 100);
            break;
        }

        return baseValue;
    }

    // this is sort of the equivalent of IsLaborItem(), IsMaterialItem(), etc,
    public isCostItemFilledIn(): boolean {
        if (this.costType == undefined)
            return false;

        // The tests in WinEst are:
        //      All Cost Types: UnitPrice or Total not zero
        //      Labor and Equip: or Prod not zero
        //      Material: or Matprice not zero or item is attached to a Supplier WBS
        //      Subs: or item is attached to a Subcontractor WBS
        let filledIn = false;

        if (this.total != undefined && this.total != 0 || this.unitCost != undefined && this.unitCost != 0) {
            // catch most cost types
            filledIn = true;
        } else if (this.conversion != undefined && this.conversion != 0 && this.costType.hasHours) {
            // catch non-zero labor and equip prods
            filledIn = true;
        } else if (this.rate != undefined && this.rate != 0 && this.costType.hasMaterialQuantity) {
            // catch non-zero material price 
            filledIn = true;
        }
        /* could probably do OK with this instead of the above two tests 
        if (this.conversion != undefined && this.conversion != 0 || this.rate != undefined && this.rate != 0) {
            // catch non-zero labor and equip prods and non-zero material price
            filledInEnough = true;
        }
        */

        //TODO: will we have the concept of a Material Supplier  WBS and a Subcontractor WBS?  If so, adjustments should be made...


        return filledIn;
    }
}
