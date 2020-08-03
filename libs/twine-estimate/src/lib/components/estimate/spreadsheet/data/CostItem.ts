import { EstimatingEntity } from './TwineRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { WbsItem } from './WbsItem';
import { CostType } from './CostType';
import { CostCenter } from './CostCenter';
import { ViewRecGroupType } from '../view/ViewRec';
import { FieldInfo } from '../field/FieldInfo'
import { EstimateFieldsLoader } from './EstimateFieldsLoader'
import { TemplateFieldInfo } from '../field/TemplateFieldInfo';
import { TypeId } from './TypeId';
import { Undefined } from '../util/undefined';

// tslint:disable:member-ordering

export enum AdjustmentMethod {
    None = 0,
    Multiply = 1,
    MarkupPercent = 2,
    MarkupAmount = 3,
    DiscountPercent = 4,
    DiscountAmount = 5,
    MarginPercent = 6,
}

export enum CostItemFlags {
    None = 0,
    showConversionInverted = 1,
}

export class CostItemBase extends EstimatingEntity {

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, TypeId.CostItem, id);
    }

    itemId: string;
    costTypeId: string;
    costCenterId: string;
    jobCostCategoryId: string;
    costCategory: string;    

    code: string;
    conversion: number;
    conversionFlags: number;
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
    costItemFlags: CostItemFlags;
    grossTotal: number;
    grossUnitCost: number;
}

export class CostItem extends CostItemBase {
    static typeId = TypeId.CostItem;
    static nameof = (name: keyof CostItem) => name;
    static typeDisplayName = "Cost Item"; // TODO: nomenclature
    //static serverRoute = "estimating/estimatecosts";

    // these are connected when all the records have been downloaded from server
    public estimateItem: EstimateItem;
    public costType: CostType | undefined;
    public costCenter: CostCenter | undefined;
    public estimate: Estimate;
    public jobCostCategoryWbsItem: WbsItem | undefined;
    //public isPending: boolean; 

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);

        this.initialize();
    }

    
    private initialize() {
        //this.isPending = false;
        //if (this.order == 0)
        //    this.order = this.id;
    }   
    
    // Rich's idea to just manage inverted productivities by special getter/setter
    /* DVRBCB
    get conversionInverted(): number {
        if (this.conversion != 0)
            return 1 / this.conversion;
        else
            return this.conversion;
    }

    set conversionInverted(value: number) {
        if (value != 0)
            this.conversion = 1 / value;
        else
            this.conversion = 0;
    }

    get conversionByUnit(): number {
        if (this.costItemFlags & CostItemFlags.showConversionInverted)
            return this.conversionInverted;
        else
            return this.conversion;
    }

    set conversionByUnit(value: number) {
        if (this.costItemFlags & CostItemFlags.showConversionInverted)
            this.conversionInverted = value;
        else
            this.conversion = value;
    }
    
    get conversionByUnitIsInverted(): boolean {
        return (this.costItemFlags & CostItemFlags.showConversionInverted) != 0;
    }
    */

    // static promoteJSONRec(record: object, estimate: Estimate | undefined): CostItem {
    //     let costItem = record as CostItem;

    //     if (typeof (record["id"]) == "number")
    //         record["id"] = record["id"].toString();

    //     Object.setPrototypeOf(costItem, CostItem.prototype);

    //     if (estimate != undefined) {
    //         costItem.estimate = estimate;
    //         costItem.estimateId = estimate.id;
    //     }

    //     costItem.typeId = CostItem.typeId;
    //     //costItem.groupType = ViewRecGroupType.None;

    //     costItem.initialize();

    //     return costItem;
    // }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): CostItem {
        let defaultRec = EstimatingEntity.defaultRecord() as CostItem;

        Object.setPrototypeOf(defaultRec, CostItem.prototype);

        defaultRec.id = "";
        defaultRec.estimateId = "";
        defaultRec.itemId = "";
        defaultRec.costTypeId = "";
        defaultRec.jobCostCategoryId = "";
        defaultRec.code = "";
        defaultRec.costCategory = "";

        defaultRec.conversion = 0;
        defaultRec.conversionFlags = 0;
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
        defaultRec.grossTotal = 0;
        defaultRec.grossUnitCost = 0;

        defaultRec.costItemFlags = 0;

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(CostItem.defaultRecord());
    }

    // return a CostItem that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    // jsonAble(): CostItem {
    //     return EstimatingEntity.cloneFromDefaultKeys(this) as CostItem;
    // }

    
    
    toDto(sparse: boolean = false): object {
        let dto: any = {};
        let defaultCostItem = CostItem.defaultRecord();
        Object.keys(defaultCostItem).forEach(key => {
            if (this[key] != undefined)
                dto[key] = this[key];
            else if (!sparse)
                dto[key] = defaultCostItem[key];
        });

        return dto;
    }    

    fromDto(dto: any, sparse: boolean = false): void {
        let defaultCostItem = CostItem.defaultRecord();
        Object.keys(defaultCostItem).forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse)
                this[key] = defaultCostItem[key];
        });
    }    

    // this is handy for testing
    clearCalculationValues() {
        this.conversion = 0;
        this.conversionAdjusted = 0;
        this.rate = 0;
        this.rateAdjusted = 0;
        this.quantity = 0;
        this.quantityAdjusted = 0;
        this.unitCostAdjusted = 0;
        this.totalAdjusted = 0;
        this.grossTotal = 0;
        this.grossUnitCost = 0;        
    }

    // tslint:disable-next-line:member-ordering
    static initializeCalculationValues(costItem: CostItemBase, takeoffQuantityAdjusted?: number) {
        costItem.conversionAdjusted = CostItem.calculateAdjustedFromBase(costItem.conversion, costItem.quantityAdjustment, costItem.quantityAdjustmentMethod);        

        if (takeoffQuantityAdjusted != undefined)
            costItem.quantityAdjusted = costItem.conversionAdjusted * takeoffQuantityAdjusted;
          
        if (costItem.rate) {
            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);            
            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
        }

        costItem.unitCostAdjusted = CostItem.calculateAdjustedFromBase(costItem.unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod);        
    
        if (takeoffQuantityAdjusted != undefined)
            costItem.totalAdjusted = costItem.unitCostAdjusted * takeoffQuantityAdjusted;
        else
            costItem.totalAdjusted = 0;            
    }

    get typeDisplayName(): string {
        return CostItem.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return CostItem.serverRoute;
    // }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        return undefined;
    } 


    // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
    // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
    // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
    // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
    // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.  
    // public idChanged(idOriginal: string, idNew: string) {
    //     if (idNew !== idOriginal) {
    //         if (this.estimate) {

    //             let costType = this.costType;
    //             if (!costType && this.costTypeId)
    //                 costType = this.costType = this.estimate.costTypes.getById(this.costTypeId);

    //             if (costType)
    //                 costType.costItems.removeById(idOriginal);

    //             this.id = idNew;

    //             if (costType)
    //                 costType.costItems.add(this);
    //         }
    //     }
    // }

    // This can be called before a record field is changed by the user to make sure that the change does not cause a
    // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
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

    public recalcFromTakeoffQuantity(takeoffQuantityAdjusted: number, isGroupRow: boolean): object {
        let costItem = this.cloneForCalculation();
    
        if (! isGroupRow) {
            costItem.total = costItem.unitCost * takeoffQuantityAdjusted;
            costItem.totalAdjusted = costItem.unitCostAdjusted * takeoffQuantityAdjusted;
            costItem.quantity = costItem.conversion * takeoffQuantityAdjusted;
            costItem.quantityAdjusted = costItem.conversionAdjusted * takeoffQuantityAdjusted;
        } else { // group row are the inverse - the totals are locked down so we back-calc 
            if (takeoffQuantityAdjusted) {
                costItem.unitCost = costItem.total / takeoffQuantityAdjusted;
                costItem.unitCostAdjusted = costItem.totalAdjusted / takeoffQuantityAdjusted;
                costItem.conversion = costItem.quantity / takeoffQuantityAdjusted;
                costItem.conversionAdjusted = costItem.quantityAdjusted / takeoffQuantityAdjusted;
                if (costItem.costType.hasRate && costItem.quantity) {
                    costItem.rate = costItem.total / costItem.quantity;
                    costItem.rateAdjusted = costItem.totalAdjusted / costItem.quantity;
                }
            } else {
                costItem.unitCost = 0;
                costItem.unitCostAdjusted = 0;
                costItem.conversion = 0;
                costItem.conversionAdjusted = 0;
            }
        }

        let changes = this.getChanges(costItem);
        this.applyChanges(changes);        

        return changes;
    }

   public  recalcGroupRowOnFieldNameChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string): object {

        // TODO: this is the case where a user types directly into a heading row and we infer their intent to impact all items
        // in the section that this heading governs.  So if they type into teh Labor Total, we understand that they want 
        // us to take the change in Labor Total they just made and distribute that proportionally accross all the items so that 
        // when we retotal all those items, the Labor Total in that heading will add up to what they just typed in


        return {};
    }

    public fieldChangeAllowed(fieldName: string): boolean {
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

    public recalcFromParentOnFieldChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string, isGroupRow: boolean): object {

        if (isGroupRow)
            return this.recalcGroupRowOnFieldNameChange(estimateItem, fieldName, changeMethod);

        return this.recalcCostItemValueChange(estimateItem, fieldName, changeMethod);
    }

    public recalcOnFieldChange(fieldNameChanged: string): object {
        // this is really meant for when the record is in a grid, which will likely not be the case for costItems
        // but maybe someday it will be
        return {};
    }

    // // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    // getTypeFieldInfos(): FieldInfo[] {
    //     return [];
    //     /* TODO
    //     let templates: TemplateFieldInfo[] | undefined;
    //     if (this.estimate)
    //         templates = this.estimate.getFieldInfoTemplatesByTypeId(CostCenter.typeId);

    //     return EstimateFieldsLoader.getCostItemFieldInfos(templates, this.costType);
    //     */
    // }

    // This code was copied over from the server and converted to TypeScript.  Aditionally, this code
    // presumes the field has already been changed and thus this method does not receive the new 
    // value to apply.  Also
    public recalcCostItemValueChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string): object {
        let takeoffQuantityAdjusted = Undefined.toValue(estimateItem.takeoffQuantityAdjusted, 0);
        let costItem = this.cloneForCalculation();

        try {
            //let costItem = this;
            //let valueAfter;
            //let valueBefore;
            //let needTotalsPageRecalc = false;

            //if (fieldName == nameof<CostItem>("unit") || fieldName == nameof<CostItem>("code"))
            //    value = Object.defaultIfUndefined<string>(value, "");
            //else
            //    value = Undefined.toValue(value, 0);


            switch (fieldName) {
                case CostItem.nameof("rate"):
                    {
                        //valueBefore = Undefined.toValue(this.rate, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.rate = value;
                        costItem.rateAdjusted = costItem.calculateAdjustedCostFromBase(costItem.rate);
                        costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;

                        break;
                    }

                case CostItem.nameof("rateAdjusted"):
                    {
                        //valueBefore = Undefined.toValue(costItem.rateAdjusted, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.rateAdjusted = value;
                        costItem.rate = costItem.calculateBaseCostFromAdjusted(costItem.rateAdjusted);
                        costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        break;
                    }

                case CostItem.nameof("conversion"):
                    {
                        //valueBefore = Undefined.toValue(costItem.conversion, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.conversion = value;
                        costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
                        costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                        if (costItem.rate != 0) {
                            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                            costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        }

                        break;
                    }

                case CostItem.nameof("conversionAdjusted"):
                    {
                        //valueBefore = Undefined.toValue(costItem.conversionAdjusted, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.conversionAdjusted = value;
                        costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                        costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                        if (costItem.rate != 0) {
                            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                            costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        }

                        break;
                    }

                case CostItem.nameof("costAdjustment"):
                    {
                        //let costAdjustment = value;
                        let costAdjustment = costItem.costAdjustment;

                        // this should be handled elesewhere to prevent us from ever getting here
                        if (costItem.costAdjustmentMethod == AdjustmentMethod.MarginPercent && costAdjustment >= 100)
                            return undefined; //not allowed

                        //valueBefore = Undefined.toValue(costItem.costAdjustment, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        costItem.costAdjustment = costAdjustment;
                        costItem.rateAdjusted = costItem.calculateAdjustedCostFromBase(costItem.rate);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;

                        break;
                    }

                case CostItem.nameof("costAdjustmentMethod"):
                    {
                        //valueBefore = Undefined.toValue(costItem.costAdjustmentMethod, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;
                        //let costAdjustmentMethod = value;

                        let costAdjustmentMethod = costItem.costAdjustmentMethod;
                        // this should be handled elesewhere to prevent us from ever getting here
                        if (costAdjustmentMethod == AdjustmentMethod.MarginPercent && costItem.costAdjustment >= 100) {
                            costItem.costAdjustment = 0;
                            //needTotalsPageRecalc = true;
                        }

                        //costItem.costAdjustmentMethod = value;
                        costItem.rateAdjusted = costItem.calculateAdjustedCostFromBase(costItem.rate);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        break;
                    }

                case CostItem.nameof("quantity"):
                    {
                        // if (takeoffQuantityAdjusted == 0) {
                        //     estimateItem.forceTakeoffQuantityToOne(changeMethod);
                        //     takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                        // }

                        // this should be handled elsewhere to prevent us from ever getting here
                        if (takeoffQuantityAdjusted == 0)
                            return undefined;

                        //valueBefore = Undefined.toValue(costItem.quantity, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.quantity = value;
                        costItem.conversion = costItem.quantity / takeoffQuantityAdjusted;
                        costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
                        costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                        if (costItem.rate != 0) {
                            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                            costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        }

                        break;
                    }

                case CostItem.nameof("quantityAdjusted"):
                    {
                        // if (takeoffQuantityAdjusted == 0) {
                        //     estimateItem.forceTakeoffQuantityToOne(changeMethod);
                        //     takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                        // }

                        // this should be handled elesewhere to prevent us from ever getting here
                        if (takeoffQuantityAdjusted == 0)
                            return undefined;

                        //valueBefore = Undefined.toValue(costItem.quantityAdjusted, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.quantityAdjusted = value;
                        costItem.conversionAdjusted = costItem.quantityAdjusted / takeoffQuantityAdjusted;
                        costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                        costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        if (costItem.rate != 0) {
                            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                            costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        }
                        break;
                    }

                case CostItem.nameof("quantityAdjustment"):
                    {
                        //let quantityAdjustment = value;
                        let quantityAdjustment = costItem.quantityAdjustment;

                        // this should be handled elesewhere to prevent us from ever getting here
                        if (costItem.quantityAdjustmentMethod == AdjustmentMethod.MarginPercent && quantityAdjustment >= 100)
                            return undefined; //not allowed

                        //valueBefore = Undefined.toValue(costItem.quantityAdjustment, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        costItem.quantityAdjustment = quantityAdjustment;
                        costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
                        costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                        if (costItem.rate != 0) {
                            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                            costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        }
                        break;
                    }

                case CostItem.nameof("quantityAdjustmentMethod"):
                    {
                        //valueBefore = Undefined.toValue(costItem.quantityAdjustmentMethod, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //let quantityAdjustmentMethod = value;
                        let quantityAdjustmentMethod = costItem.quantityAdjustmentMethod;

                        if (quantityAdjustmentMethod == AdjustmentMethod.MarginPercent && costItem.quantityAdjustment >= 100) {
                            //needTotalsPageRecalc = true;
                            costItem.quantityAdjustment = 0;
                        }

                        costItem.quantityAdjustmentMethod = quantityAdjustmentMethod;
                        costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
                        costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                        if (costItem.rate != 0) {
                            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
                            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                            costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        }
                        break;
                    }

                case CostItem.nameof("total"):
                    {
                        // if (takeoffQuantityAdjusted == 0) {
                        //     estimateItem.forceTakeoffQuantityToOne(changeMethod);
                        //     takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                        // }

                        // this should be handled elesewhere to prevent us from ever getting here
                        if (takeoffQuantityAdjusted == 0)
                            return undefined;

                        //valueBefore = Undefined.toValue(costItem.total, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.total = value;
                        costItem.unitCost = costItem.total / takeoffQuantityAdjusted;
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        if (costItem.rate != 0 &&
                            costItem.conversionAdjusted != 0) {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                            costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        }
                        break;
                    }

                case CostItem.nameof("totalAdjusted"):
                    {
                        // this should be handled elesewhere to prevent us from ever getting here
                        if (takeoffQuantityAdjusted == 0)
                            return undefined;

                        //valueBefore = Undefined.toValue(costItem.totalAdjusted, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.totalAdjusted = value;
                        costItem.unitCostAdjusted = costItem.totalAdjusted / takeoffQuantityAdjusted;
                        costItem.unitCost = costItem.calculateBaseCostFromAdjusted(costItem.unitCostAdjusted);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        if (costItem.rate != 0 &&
                            costItem.conversionAdjusted != 0) {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                            costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        }
                        break;
                    }

                case CostItem.nameof("code"):
                    {
                        //valueBefore = costItem.code;
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.code = value;
                        //todo: labor/equipment/material tables!
                        break;
                    }

                case CostItem.nameof("unit"):
                    {
                        //valueBefore = costItem.unit;
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.unit = value;
                        // todo: maybe calculate conversion, quantity, rate, based on this unit change
                        // Labor and equipment for example, if change hours to days, if we know the hours per day
                        // we could calculate.
                        // For material, if the existing unit type is the same as the one being changed to, we could calculate,
                        // but the calculation wouldn't always be what the user wants.

                        break;
                    }

                case CostItem.nameof("unitCost"):
                    {
                        //valueBefore = Undefined.toValue(costItem.unitCost, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.unitCost = value;
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        if (costItem.rate != 0) {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                            costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        }
                        break;
                    }

                case CostItem.nameof("unitCostAdjusted"):
                    {
                        //valueBefore = Undefined.toValue(costItem.unitCostAdjusted, 0);
                        //valueAfter = value;
                        //needTotalsPageRecalc = valueBefore != valueAfter;

                        //costItem.unitCost = value;
                        costItem.unitCost = costItem.calculateBaseCostFromAdjusted(costItem.unitCostAdjusted);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                        if (costItem.rate != 0) {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
                            costItem.quantity = takeoffQuantityAdjusted * costItem.conversion;
                        }
                        break;
                    }

                default:
                    return {};

            }
        } catch (error) {
            alert("recalcCostItemValueChange");
            console.log("recalcCostItemValueChange: " + JSON.stringify(error));
        }

        let changes = this.getChanges(costItem);
        this.applyChanges(changes);

        return changes;
    }

    private getChanges(costItem: CostItem, fieldNameExclude?: string): object {
        let changes = {};
        let combined = { ...this, ...costItem };
        let keys = Object.keys(combined);
        
        keys.forEach(key => {
            let oldValue = this[key];
            let newValue = costItem[key];
            if (oldValue == undefined && (newValue === 0 || newValue === "" || newValue === false)) {
                // nothing to do 
            } else if (newValue == undefined && (oldValue === 0 || oldValue === "" || oldValue === false)) {
                // nothing to do 
            } else if (key != fieldNameExclude && oldValue != newValue) {
                changes[key] = newValue;
            }
        });

        return changes;
    }

    private applyChanges(changes: object): void {
        Object.keys(changes).forEach(key => {
            this[key] = changes[key];
        });
    }

    public calculateAdjustedCostFromBase(baseValue: number): number {
        return CostItem.calculateAdjustedFromBase(baseValue, this.costAdjustment, this.costAdjustmentMethod);
    }

    public calculateAdjustedQuantityFromBase(baseValue: number): number {
        return CostItem.calculateAdjustedFromBase(baseValue, this.quantityAdjustment, this.quantityAdjustmentMethod);
    }

    // tslint:disable-next-line:member-ordering
    public static calculateAdjustedFromBase(baseValue: number, adjustment: number, method: AdjustmentMethod): number {
        // in case any of these are coming in as undefined rather than 0 (which is allowed in theory)
        baseValue = Undefined.toValue(baseValue, 0);
        adjustment = Undefined.toValue(adjustment, 0);
        method = Undefined.toValue(method, AdjustmentMethod.None);

        let adjustedValue = baseValue; //the default is no adjustment

        switch (method) {
        case AdjustmentMethod.Multiply:
            adjustedValue = baseValue * (adjustment == 0 ? 1 : adjustment);
            break;

        case AdjustmentMethod.MarkupPercent:
            adjustedValue = baseValue * (1 + adjustment / 100);
            break;

        case AdjustmentMethod.MarkupAmount:
            adjustedValue = baseValue + adjustment;
            break;

        case AdjustmentMethod.DiscountPercent:
            adjustedValue = baseValue * (1 - adjustment / 100);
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
        return CostItem.calculateBaseFromAdjusted(adjustedValue, this.costAdjustment, this.costAdjustmentMethod);
    }

    public calculateBaseQuantityFromAdjusted(adjustedValue: number): number {
        return CostItem.calculateBaseFromAdjusted(adjustedValue, this.quantityAdjustment, this.quantityAdjustmentMethod);
    }

    // tslint:disable-next-line:member-ordering
    public static calculateBaseFromAdjusted(adjustedValue: number, adjustment: number, method: AdjustmentMethod): number {
        // in case any of these are coming in as undefined rather than 0 (which is allowed in theory)
        adjustedValue = Undefined.toValue(adjustedValue, 0);
        adjustment = Undefined.toValue(adjustment, 0);
        method = Undefined.toValue(method, AdjustmentMethod.None);

        let baseValue = adjustedValue; //the default is no adjustment

        switch (method) {
        case AdjustmentMethod.Multiply:
            baseValue = adjustedValue / (adjustment == 0 ? 1 : adjustment);
            break;

          case AdjustmentMethod.MarkupPercent: {
            let divideBy = 1 + adjustment / 100;
            if (divideBy != 0)
                baseValue = adjustedValue / divideBy;
            }
            break;

        case AdjustmentMethod.MarkupAmount:
            baseValue = adjustedValue - adjustment;
            break;

          case AdjustmentMethod.DiscountPercent: {
            let divideBy = 1 - adjustment / 100;
            if (divideBy != 0)
                baseValue = adjustedValue / divideBy;
            }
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

    // This returns a string identifying the first field found to be inconsistent.
    // If the item appeas consistenty, return empty string 
    calculationIsInconsistentOn(takeoffQuantityAdjusted: number): string {
        let costItem = this.cloneForCalculation();
       
        if (costItem.conversionAdjusted != this.calculateAdjustedQuantityFromBase(costItem.conversion))
            return CostItem.nameof("conversionAdjusted");
        
        if (costItem.quantity != takeoffQuantityAdjusted * costItem.conversion)
            return CostItem.nameof("quantity");
        
        if (costItem.quantityAdjusted != takeoffQuantityAdjusted * costItem.conversionAdjusted)
            return CostItem.nameof("quantityAdjusted");

        if (costItem.rate) {
            if (costItem.unitCost != costItem.rate * costItem.conversionAdjusted)
                return CostItem.nameof("unitCost");
            
            if (costItem.unitCostAdjusted != costItem.calculateAdjustedCostFromBase(costItem.unitCost))
                return CostItem.nameof("unitCostAdjusted");
            
            if (costItem.total != takeoffQuantityAdjusted * costItem.unitCost)
                return CostItem.nameof("total");
            
            if (costItem.totalAdjusted != takeoffQuantityAdjusted * costItem.unitCostAdjusted)
                return CostItem.nameof("totalAdjusted");
        } else {
                
            if (costItem.unitCostAdjusted != costItem.calculateAdjustedCostFromBase(costItem.unitCost))
                return CostItem.nameof("unitCostAdjusted");
                    
            if (costItem.total != takeoffQuantityAdjusted * costItem.unitCost)
                return CostItem.nameof("unitCostAdjusted");
            
            if (costItem.totalAdjusted != takeoffQuantityAdjusted * costItem.unitCostAdjusted)        
                return CostItem.nameof("unitCostAdjusted");
        }

        return "";
    }

    // if you just want a boolean telling you if the cost item calculations are consistent, here you go
    calculationIsConsistent(takeoffQuantityAdjusted: number): boolean {
        let inconsistentFieldName = this.calculationIsInconsistentOn(takeoffQuantityAdjusted);
        return inconsistentFieldName != "";
    }

    
    // this attempts to put a cost item in a consistent state
    repairInconsistentCalculations(takeoffQuantityAdjusted?: number): void {
        let breakOnRepairs = true;
        let costItem = this;//.cloneForCalculation();
        let beforeRepairs = this.cloneForCalculation();

        if (costItem.costAdjustmentMethod != costItem.costType.costAdjustmentMethod) {
            costItem.costAdjustmentMethod = costItem.costType.costAdjustmentMethod;
        }

        if (costItem.quantityAdjustmentMethod != costItem.costType.quantityAdjustmentMethod) {
            costItem.quantityAdjustmentMethod = costItem.costType.quantityAdjustmentMethod;
        }

        if (costItem.conversionAdjusted != costItem.calculateAdjustedQuantityFromBase(costItem.conversion))
            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
        
        if (takeoffQuantityAdjusted != undefined) {
            if (costItem.quantity != takeoffQuantityAdjusted * costItem.conversion)
                costItem.quantity = takeoffQuantityAdjusted * costItem.conversion
        
            if (costItem.quantityAdjusted != takeoffQuantityAdjusted * costItem.conversionAdjusted)
                costItem.quantityAdjusted = takeoffQuantityAdjusted * costItem.conversionAdjusted;
        }

        if (costItem.rate) {
            if (costItem.unitCost != costItem.rate * costItem.conversionAdjusted)
                costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
            
            if (costItem.unitCostAdjusted != costItem.calculateAdjustedCostFromBase(costItem.unitCost))
                costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
            
            if (takeoffQuantityAdjusted != undefined) {

                if (costItem.total != takeoffQuantityAdjusted * costItem.unitCost)
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost
            
                if (costItem.totalAdjusted != takeoffQuantityAdjusted * costItem.unitCostAdjusted)
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
            }
        } else {
                
            if (costItem.unitCostAdjusted != costItem.calculateAdjustedCostFromBase(costItem.unitCost))
                costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);

            if (takeoffQuantityAdjusted != undefined) {
            
                if (costItem.total != takeoffQuantityAdjusted * costItem.unitCost)
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
            
                if (costItem.totalAdjusted != takeoffQuantityAdjusted * costItem.unitCostAdjusted)
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
            }
        }

        if (breakOnRepairs) {
            let defaultRecord = CostItem.defaultRecord();
            Object.keys(defaultRecord).forEach(key => {
                if (defaultRecord[key] === 0) {
                    let before = Undefined.toZero(beforeRepairs[key]);
                    let after = Undefined.toZero(costItem[key]);
                    if (before != after) {
                        // set a breakpoint here
                        let breakHere = 1;
                    }
                }
            });
        }
    }

    cloneForCalculation(): CostItem {
        let costItem = new CostItem(this.estimate, this.id);

        costItem.fromDto(this);
        costItem.costType = this.costType;
        
        return costItem;
    }

    toSparse(): void {
        let defaultCostItem = CostItem.defaultRecord();
        Object.keys(defaultCostItem).forEach(key => {
            if (this[key] == defaultCostItem[key] && (defaultCostItem[key] === 0 || defaultCostItem[key] === "" || defaultCostItem[key] === false))
                delete(this[key]);
        });
    }

    
    // this is sort of the equivalent of IsLaborItem(), IsMaterialItem(), etc,
    get isCostItemPopulated(): boolean {
        const conversion = Undefined.toZero(this.conversion);
        const rate = Undefined.toZero(this.rate);
        const unitCost = Undefined.toZero(this.unitCost);
        const quantity = Undefined.toZero(this.quantity);
        //if (this.costType == undefined)
        //    return false;

        let filledIn = false;
        
        // // The tests in WinEst are:
        // //      All Cost Types: UnitPrice or Total not zero
        // //      Labor and Equip: or Prod not zero
        // //      Material: or Matprice not zero or item is attached to a Supplier WBS
        // //      Subs: or item is attached to a Subcontractor WBS
        // let filledIn = false;

        // if (unitCost != 0) {
        //     // catch most cost types
        //     filledIn = true;
        // } else if (conversion != 0 && this.costType.hasHours) {
        //     // catch non-zero labor and equip prods
        //     filledIn = true;
        // } else if (rate != 0 && this.costType.hasMaterialQuantity) {
        //     // catch non-zero material price 
        //     filledIn = true;
        // }

        // Actually, will do well with this instead of the above tests 
        //  this catches MatPrice+MatConversionMatQuantity, (rate+conversion+quantity), LaborEquipRate+LaborEquipProd (rate+conversion), and all unitCosts
        if (unitCost != 0 || conversion != 0 || rate != 0 || quantity != 0) {
            filledIn = true;
        }
        

        //TODO: will we have the concept of a Material Supplier  WBS and a Subcontractor WBS?  If so, adjustments should be made...


        return filledIn;
    }
}
