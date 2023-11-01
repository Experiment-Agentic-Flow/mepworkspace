import { EstimatingEntity } from './TwineRec';
import { Estimate, LabEqCrewOrFleet, LabEqDatabase, LabEqRateTable, LabEqRateTableBaseColumn, LabEqRateTableMember } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { WbsItem } from './WbsItem';
import { CostType } from './CostType';
import { CostCenter } from './CostCenter';
import { TypeId } from './TypeId';
import { Enumerable, FieldPath, FlagField, RepositoryById, RepositoryByKeys, Undefined, ValueToText } from "@hcworkspace/ecui/utils-common";;
import { Guid } from 'guid-typescript';
import { CostCategory, CostTypeFlags } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ChangeMethod, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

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

export enum ConversionUnitKey {
  TimePerQty = "T/Q",
  QtyPerTime = "Q/T",
}

export class CostItemValueToTextMaps {
  static readonly adjustmentMethod: ValueToText[] =  [
      { value: AdjustmentMethod.Multiply, text: "", translationKey: "adjustmentMethod.multiply"}, 
      { value: AdjustmentMethod.MarkupPercent, text: "", translationKey: "adjustmentMethod.markupPercent"},
      { value: AdjustmentMethod.MarkupAmount, text: "", translationKey: "adjustmentMethod.markupAmount"},
      { value: AdjustmentMethod.DiscountPercent, text: "", translationKey: "adjustmentMethod.discountPercent"},
      { value: AdjustmentMethod.DiscountAmount, text: "", translationKey: "adjustmentMethod.discountAmount"},
      { value: AdjustmentMethod.MarginPercent, text: "", translationKey: "adjustmentMethod.marginPercent"},
    ];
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
    labEqDatabaseId: string;

    code: string;
    labEqRateTableName: string;
    labEqRateTableColumnName: string;

    conversion: number;
    //conversionFlags: number;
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
    flags: CostItemFlags;
    grossTotal: number;
    grossUnitCost: number;
}

export class CostItem extends CostItemBase {
    static typeId = TypeId.CostItem;
    static nameof = (name: keyof CostItem) => name;
    static typeDisplayName = "Cost Item"; // TODO: nomenclature // only for debugging, at this point.
    //static serverRoute = "estimating/estimatecosts";

    // these are connected when all the records have been downloaded from server
    public estimateItem: EstimateItem;
    public costType: CostType | undefined;
    public costCenter: CostCenter | undefined;
    public estimate: Estimate;
    public jobCostCategoryWbsItem: WbsItem | undefined;
    //public isPending: boolean;

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id ?? Guid.create().toString())

        this.initialize();
    }

    private initialize() {
        //this.isPending = false;
        //if (this.order == 0)
        //    this.order = this.id;
    }

    // Rich's idea to just manage inverted productivities by special getter/setter
    get conversionInverted(): number {
        if (this.conversion)
            return 1 / this.conversion;
        else
            return this.conversion ?? 0;
    }

    set conversionInverted(value: number) {
        if (value)
            this.conversion = 1 / value;
        else
            this.conversion = 0;
    }

    get conversionAdjustedInverted(): number {
        if (this.conversionAdjusted)
            return 1 / this.conversionAdjusted;
        else
            return this.conversionAdjusted ?? 0;
    }

    set conversionAdjustedInverted(value: number) {
        if (value)
            this.conversionAdjusted = 1 / value;
        else
            this.conversionAdjusted = 0;
    }

    get conversionByUnit(): number {
        if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted))
            return this.conversionInverted;
        else
            return this.conversion;
    }

    set conversionByUnit(value: number) {
        if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted))
            this.conversionInverted = value;
        else
            this.conversion = value;
    }

    get conversionAdjustedByUnit(): number {
        if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted))
            return this.conversionAdjustedInverted;
        else
            return this.conversionAdjusted;
    }

    set conversionAdjustedByUnit(value: number) {
        if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted))
            this.conversionAdjustedInverted = value;
        else
            this.conversionAdjusted = value;
    }

    set conversionByUnitIsInverted(value: boolean) {
        this.flags = FlagField.setOrClearFlag(this.flags, CostItemFlags.showConversionInverted, value);
    }

    get conversionByUnitIsInverted(): boolean {
        return FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted);
    }

    get conversionUnit(): string {
        if (this.isCostItemEmpty)
            return undefined;

        return this.conversionByUnitIsInverted ? ConversionUnitKey.QtyPerTime : ConversionUnitKey.TimePerQty;
    }

    set conversionUnit(value: string) {
        this.conversionByUnitIsInverted = value === ConversionUnitKey.QtyPerTime;
    }
    
    conversionUnitText(conversionUnit: string, takeoffUnit: string, hourText: string, unitText: string): string {
        const conversionByUnitIsInverted = conversionUnit == ConversionUnitKey.QtyPerTime;
        if ( ! takeoffUnit)
            takeoffUnit = unitText;

        return conversionByUnitIsInverted ? takeoffUnit + "/" + hourText : hourText + "/" + takeoffUnit; 
    }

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

    set labEqDatabaseName(value: string) {
      let labEqType: LabEqType;
      if (this.costType.costCategory == CostCategory.Labor)
        labEqType = LabEqType.Labor;
      else if (this.costType.costCategory == CostCategory.Equipment)
        labEqType = LabEqType.Equipment;

      if ( ! value)
        this.labEqDatabaseId = "";      
      else {
        const entry = this.estimate?.labEqDatabases.firstOrDefault(database => database.name === value && database.type === labEqType);
        if (entry)
          this.labEqDatabaseId = entry.id;
      }
    }

    get labEqDatabaseName(): string {
      const entry = this.estimate?.labEqDatabases.getById(this.labEqDatabaseId);
      return entry ? entry.name : "";
    }

    get labEqTradeName(): string {
      const entry = undefined;//this.estimate?.labEqTrades.getByKeys([this.labEqDatabaseId, this.code]);
      return entry ? entry.name : "";
    }

    get labEqPieceName(): string {
      const entry = undefined;//this.estimate?.labEqPieces.getByKeys([this.labEqDatabaseId, this.code]);
      return entry ? entry.name : "";
    }

    get labEqCrewName(): string {
      const entry = this.estimate?.labEqCrews.getByKeys([this.labEqDatabaseId, this.code]);
      return entry ? entry.name : "";
    }

    get labEqFleetName(): string {
      const entry = this.estimate?.labEqCrews.getByKeys([this.labEqDatabaseId, this.code]);
      return entry ? entry.name : "";
    }

    private static defaultCostItem: CostItem;
    private static defaultCostItemObject: object;

    // We maintain a default record has all basic fields(number, boolean, string, Date) assigned with a default value and
    // also a record that contains only the basic fields (be they properties or actual field)).
    // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
    private static setUpCostItemDefaults() {
        const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
        const defaultRec = { ...defaultEstimatingEntity } as CostItem;
        const defaultObject = {};
        Object.assign(defaultObject, EstimatingEntity.defaultObject());

        Object.setPrototypeOf(defaultRec, CostItem.prototype);

        defaultObject[CostItem.nameof("id")] = "";
        defaultObject[CostItem.nameof("estimateId")] = "";
        defaultObject[CostItem.nameof("itemId")] = "";
        defaultObject[CostItem.nameof("costTypeId")] = "";
        defaultObject[CostItem.nameof("costCenterId")] = "";
        defaultObject[CostItem.nameof("jobCostCategoryId")] = "";
        defaultObject[CostItem.nameof("code")] = "";
        defaultObject[CostItem.nameof("labEqDatabaseId")] = "";
        defaultObject[CostItem.nameof("labEqRateTableName")] = "";
        defaultObject[CostItem.nameof("labEqRateTableColumnName")] = "";

        defaultObject[CostItem.nameof("costCategory")] = "";

        defaultObject[CostItem.nameof("conversion")] = 0;
        //defaultObject[CostItem.nameof("conversionFlags")] = 0;
        defaultObject[CostItem.nameof("conversionAdjusted")] = 0;
        defaultObject[CostItem.nameof("quantity")] = 0;
        defaultObject[CostItem.nameof("quantityAdjustment")] = 0;
        defaultObject[CostItem.nameof("quantityAdjustmentMethod")] = 0;
        defaultObject[CostItem.nameof("quantityAdjusted")] = 0;

        defaultObject[CostItem.nameof("unit")] = "";

        defaultObject[CostItem.nameof("rate")] = 0;
        defaultObject[CostItem.nameof("costAdjustment")] = 0;
        defaultObject[CostItem.nameof("costAdjustmentMethod")] = 0;
        defaultObject[CostItem.nameof("rateAdjusted")] = 0;
        defaultObject[CostItem.nameof("unitCost")] = 0;
        defaultObject[CostItem.nameof("unitCostAdjusted")] = 0;
        defaultObject[CostItem.nameof("total")] = 0;
        defaultObject[CostItem.nameof("totalAdjusted")] = 0;
        defaultObject[CostItem.nameof("grossTotal")] = 0;
        defaultObject[CostItem.nameof("grossUnitCost")] = 0;

        defaultObject[CostItem.nameof("flags")] = 0;

        Object.assign(defaultRec, defaultObject);
        CostItem.defaultCostItem = defaultRec;
        CostItem.defaultCostItemObject = defaultObject;
    }

    // Mainly for UT
    static resetDefaults() {
        CostItem.defaultCostItem = undefined;
        CostItem.defaultCostItemObject = undefined;
    }

    static defaultRecord(): CostItem {
        if (CostItem.defaultCostItem === undefined)
            CostItem.setUpCostItemDefaults();

        return CostItem.defaultCostItem;
    }
    /* Uncomment if used
    static defaultObject(): object {
        if (CostItem.defaultCostItemObject === undefined)
            CostItem.setUpCostItemDefaults();

        return CostItem.defaultCostItemObject;
    }*/

    static defaultObjectKeys(): string[] {
        if (CostItem.defaultCostItemObject === undefined) {
            CostItem.setUpCostItemDefaults();
        }

        return Object.keys(CostItem.defaultCostItemObject);
    }

    defaultObjectKeys(): string[] {
        return CostItem.defaultObjectKeys();
    }

    public getDefaultValueByFieldName(fieldName: string): any {
      let value;
      if (FieldPath.countPathParts(fieldName) === 1)
        value = CostItem.defaultObject[fieldName];

      return value;
    }


    clone(copyTo?: CostItem): CostItem {
      const defaultCostItemKeys = this.defaultObjectKeys();
      if ( ! copyTo)
          copyTo = new CostItem(this.estimateId, this.id);

      defaultCostItemKeys.forEach(key => {
          if (key !== CostItem.nameof("id")) {
              if (this[key] !== undefined)
                copyTo[key] = this[key];
          }
      });

      return copyTo;
  }

    toDto(sparse: boolean = false): object {
        const dto: any = {};
        const defaultCostItem = CostItem.defaultRecord();
        const defaultCostItemKeys = this.defaultObjectKeys();

        defaultCostItemKeys.forEach(key => {
            if (key !== CostItem.nameof("id")) {
                if (this[key] != undefined)
                    dto[key] = this[key];
                else if (!sparse)
                    dto[key] = defaultCostItem[key];
            }
        });

        return dto;
    }

    fromDto(dto: any, sparse: boolean = false): void {
        const defaultCostItem = CostItem.defaultRecord();
        const defaultCostItemKeys = this.defaultObjectKeys();

        defaultCostItemKeys.forEach(key => {
            if (key !== CostItem.nameof("id")) {
                if (dto[key] != undefined) {
                    this[key] = dto[key];
                }
                else if (!sparse) {
                    this[key] = defaultCostItem[key];
                }
            }
        });

        // renamed field, deal with it.
        const flags = dto["costItemFlags"];
        if (flags != undefined)
          this.flags = flags;
        /* TODO: Uncomment if still needed
        if (this["costItemFlags"])
          delete this["costItemFlags"];*/

    }
    
    /* Uncomment if needed
    fromCostDto(costDto: {conversion: number, rate: number, quantityAdjustment: number, unitCost: number}): void {
        this.fromDto(costDto);
        this.conversionAdjusted = this.conversion;
        this.unitCostAdjusted = this.unitCost;
        this.rateAdjusted = this.rate;
        this.conversionAdjusted = CostItem.calculateAdjustedFromBase(this.conversion, this.quantityAdjustment, this.quantityAdjustmentMethod);
    }*/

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

    // TODO: get rid of this once we have repaired all places that were incorrect
    static defaultCostCategoryFlags(costCategory: string): number {
      let costTypeFlags = 0  
      if (costCategory === CostCategory.Material)
          // tslint:disable-next-line: no-bitwise
          costTypeFlags = CostTypeFlags.HasUnit | CostTypeFlags.ConversionZeroIsOne | CostTypeFlags.ConversionDoNotRecalc | CostTypeFlags.QuantityIsNotTotalizable;
      else if (costCategory === CostCategory.Labor || costCategory === CostCategory.Equipment)
          costTypeFlags = CostTypeFlags.HasRate;

      return costTypeFlags;
    }

    // tslint:disable-next-line:member-ordering
    static initializeCalculationValues(costItem: CostItemBase, costTypeFlags: number, takeoffQuantityAdjusted?: number) {
        let previousValue = 0;
        let breakpoint = 0;

        previousValue = costItem.conversionAdjusted;

        costItem.conversionAdjusted = CostItem.calculateAdjustedFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags), costItem.quantityAdjustment, costItem.quantityAdjustmentMethod);

        if (previousValue !== costItem.conversionAdjusted)
            breakpoint = 1;

        previousValue = costItem.quantityAdjusted;

        if (takeoffQuantityAdjusted !== undefined)
            costItem.quantityAdjusted = CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags) * takeoffQuantityAdjusted;

        if (previousValue !== costItem.quantityAdjusted)
            breakpoint = 2;

        if (costItem.rate) {
            previousValue = costItem.rateAdjusted;

            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);

            if (previousValue !== costItem.rateAdjusted)
                breakpoint = 3;

            previousValue = costItem.unitCost;

            costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);

            if (previousValue !== costItem.unitCost)
                breakpoint = 4;
        }

        previousValue = costItem.unitCostAdjusted;

        costItem.unitCostAdjusted = CostItem.calculateAdjustedFromBase(costItem.unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod);

        if (previousValue !== costItem.unitCostAdjusted)
            breakpoint = 5;

        previousValue = costItem.totalAdjusted;

        if (takeoffQuantityAdjusted !== undefined)
            costItem.totalAdjusted = costItem.unitCostAdjusted * takeoffQuantityAdjusted;
        else
            costItem.totalAdjusted = 0;

        if (previousValue !== costItem.totalAdjusted)
            breakpoint = 6;

        CostItem.setGrossValues(costItem);             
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

    // tslint:disable: no-bitwise
    public recalcFromTakeoffQuantity(takeoffQuantityAdjusted: number, isGroupRow: boolean): TrackableChangeUpdate {
        const costItem = this.cloneForCalculation();
        const costTypeFlags = costItem.costType.costTypeFlags;

        takeoffQuantityAdjusted = Undefined.toZero(takeoffQuantityAdjusted);
        
        if (! isGroupRow) {
            costItem.total = costItem.unitCost * takeoffQuantityAdjusted;
            costItem.totalAdjusted = costItem.unitCostAdjusted * takeoffQuantityAdjusted;
            if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
              if (costItem.rate || costItem.quantityAdjustment) {
                costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
              } else {
                  costItem.quantity = 0;
                  costItem.quantityAdjusted = 0;
              }
            } else {
              costItem.quantity = CostItem.conversionMultiplier(costItem.conversion, costTypeFlags) * takeoffQuantityAdjusted;
              costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
            }

            // CostItem.debugAlertIfDiff(
            //     takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags), 
            //     costItem.quantityAdjusted, 
            //     "quantityAdjusted diff ways of calc not matching, when chaneg takeoffQty");
              
        } else { // group row are the inverse - the totals are locked down so we back-calc
            if (takeoffQuantityAdjusted) {
                costItem.unitCost = costItem.total / takeoffQuantityAdjusted;
                costItem.unitCostAdjusted = costItem.totalAdjusted / takeoffQuantityAdjusted;
                costItem.conversion = costItem.quantity / takeoffQuantityAdjusted;
                costItem.conversionAdjusted = costItem.quantityAdjusted / takeoffQuantityAdjusted;

                // For strange reason, costItem.costType.hasRate could be undefined, so use below instead
                const f1 = (costItem.costType.conversionFlags & CostTypeFlags.HasRate) !== 0;
                if (f1 && costItem.quantity) {
                    costItem.rate = costItem.total / costItem.quantity;
                    costItem.rateAdjusted = costItem.totalAdjusted / costItem.quantity;
                }
            } else {
                costItem.unitCost = 0;
                costItem.unitCostAdjusted = 0;
                costItem.conversion = 0;
                costItem.conversionAdjusted = 0;
            }

            costItem.quantityAdjustment = 0;

            // we can show an effective Labor/Equip/Subs Factor
            if (costItem.costType.hasHours)// && costItem.quantity && costItem.quantityAdjusted != costItem.quantity)
                costItem.quantityAdjustment = costItem.quantity && costItem.quantity != costItem.quantityAdjusted ? costItem.quantityAdjusted/costItem.quantity : 0;

            // we can show an effective cost adjustment
            //if (costItem.unitCost && costItem.unitCostAdjusted != costItem.unitCost)
            costItem.costAdjustment = costItem.unitCost && costItem.unitCost != costItem.unitCostAdjusted ? costItem.unitCostAdjusted/costItem.unitCost : 0;

            costItem.grossUnitCost = takeoffQuantityAdjusted ? (costItem.grossTotal / takeoffQuantityAdjusted) : 0;
        }

        // if ( ! environment.production) {
        //     const inconsistentField = CostItem.calculationIsInconsistentOn(costItem, costTypeFlags, takeoffQuantityAdjusted, isGroupRow);
        //     if  (inconsistentField) {
        //         console.log("recalcFromTakeoffQuantity costItem has an inconsistency: " + inconsistentField);
        //         // step through here
        //         CostItem.calculationIsInconsistentOn(costItem, costTypeFlags, takeoffQuantityAdjusted, isGroupRow);                
        //     }
        // }

        const setGrossValues = (costItem.unitCostAdjusted !== this.unitCostAdjusted) || (costItem.totalAdjusted !== this.totalAdjusted);

        const trackableChangeUpdate = this.getChanges("", "", "", costItem);
        
        this.applyChanges(trackableChangeUpdate);

        if (setGrossValues)
            CostItem.setGrossValues(this);

        return trackableChangeUpdate;
    }

    // we need to consider how we deal with these fields regarding sending to the service.
    // because under certain markup situations, a single change to one item could cause
    // all items to havetheir Grosstotal to change.  Shipping this information to service would be very very expensive.
    //
    public static setGrossValues(costItem: CostItemBase, toNaN = false): void {
        costItem.grossTotal = toNaN ? NaN : costItem.totalAdjusted;
        costItem.grossUnitCost = toNaN ? NaN : costItem.unitCostAdjusted;
    }

    
    public recalcGroupRowOnFieldNameChange(estimateItem: EstimateItem, fieldName: string, changeMethod: ChangeMethod): TrackableChangeUpdate {
        // TODO when we support this kind of thing
        // this is the case where a user types directly into a heading row (or changes a droplist or combobox).

        return new TrackableChangeUpdate(estimateItem ? estimateItem.id : "", estimateItem ? estimateItem.typeId : "", fieldName, changeMethod);
    }

    public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
        switch (fieldName) {
            case CostItem.nameof("grossTotal"):
            case CostItem.nameof("grossUnitCost"):
            {
                return false; //not allowed, these are cacluated by the totals page
            }

            case CostItem.nameof("costAdjustment"):
            {
                if (this.costAdjustmentMethod === AdjustmentMethod.MarginPercent && this.costAdjustment >= 100) {
                    return false; //not allowed
                }

                break;
            }

            case CostItem.nameof("quantityAdjustment"):
            {
                if (this.quantityAdjustmentMethod === AdjustmentMethod.MarginPercent && this.quantityAdjustment >= 100)
                    return false; //not allowed

                break;
            }
            case CostItem.nameof("conversionUnit"):
            {
                if ( ! this.costType.hasHours || ! this.conversion)
                    return false; //not allowed

                break;
            }            
            /* TODO: Uncomment if needed
            case CostItem.nameof("quantityAdjusted"):
            case CostItem.nameof("quantity"):
            case CostItem.nameof("total"):
            case CostItem.nameof("totalAdjusted"):
            {
                // TODO: we will allow this and set takeoffQuantityAdjusted to 1 where appropriate
                //if (this.estimateItem && this.estimateItem.takeoffQuantityAdjusted == 0)
                //    return false;

                break;
            }*/
        }

        return true;
    }

    public recalcFromParentOnFieldChange(estimateItem: EstimateItem, fieldName: string, changeMethod: ChangeMethod, isGroupRow: boolean, oldValue? : any): TrackableChangeUpdate {

        if (isGroupRow)
            return this.recalcGroupRowOnFieldNameChange(estimateItem, fieldName, changeMethod);

        return this.recalcCostItemValueChange(estimateItem, fieldName, changeMethod, oldValue);
    }

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
        // this is really meant for when the record is in a grid, which will likely not be the case for costItems
        // but maybe someday it will be
        const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
        
        return trackableChangeUpdate;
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

    public static conversionMultiplier(value: number, costTypeFlags: number) {
        if ( ! FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne))
            return value;

        return value ? value : 1;
    }
/*
    dumpNumericFields(prefix: string, costItem: CostItem) {
      Object.keys(costItem).forEach(key => {
        const value = costItem[key];
        if (typeof value === "number" && value != 0) {
          console.log(prefix + " - " + key + ": " + value);
        }
      })
    }
*/

    static isLabEqFieldName(fieldName: string): boolean {
      return fieldName === CostItem.nameof("code") || 
        fieldName === CostItem.nameof("labEqDatabaseId") || 
        fieldName === CostItem.nameof("labEqDatabaseName") || 
        fieldName === CostItem.nameof("labEqRateTableName") || 
        fieldName === CostItem.nameof("labEqRateTableColumnName");
    }    


    recalcOnLabEqChange(fieldName: string, oldValue: string): boolean {
        let costItem = this;
        let isEquipment = costItem.costType.costCategory === CostCategory.Equipment;
        let isLabor = costItem.costType.costCategory === CostCategory.Labor;
        
        if ( ! (isLabor || isEquipment))
            return false;

        if ( ! CostItem.isLabEqFieldName(fieldName))
            return false;

        const labEqDatabases = this.estimate.labEqDatabases;
        const labEqCrewsFleets = isLabor ? this.estimate.labEqCrews : this.estimate.labEqFleets;
        const labEqRateTables = isLabor ? this.estimate.labEqLaborRateTables : this.estimate.labEqEquipmentRateTables;
        const labEqRateTableMembers = this.estimate.labEqRateTableMembers;

        return this.recalcOnLabEqChangeFromLabEqData(fieldName, labEqDatabases, labEqCrewsFleets, labEqRateTables, labEqRateTableMembers);
    }

    recalcOnLabEqChangeFromLabEqData(
      fieldName: string,
      labEqDatabases: RepositoryById<LabEqDatabase>, 
      labEqCrewsFleets: RepositoryByKeys<LabEqCrewOrFleet>, 
      labEqRateTables: RepositoryByKeys<LabEqRateTable>,
      labEqRateTableMembers: RepositoryByKeys<LabEqRateTableMember>): boolean {
        const autoSelectIfOnlyOne = true; // TODO: is this a reasonable idea?  If only one rate table or column in this db or rate table, just choose it for the user?

        let costItem = this;        
        //let oldLabEqDatabaseId = costItem.labEqDatabaseId;
        let newLabEqDatabaseId = costItem.labEqDatabaseId;

        let selectedDatabase = this.estimate.labEqDatabases.firstOrDefault(db => db.id == newLabEqDatabaseId);
        if ( ! selectedDatabase) {
          costItem.labEqDatabaseId = ""              
          newLabEqDatabaseId = "";
        }

        if (fieldName === CostItem.nameof("labEqDatabaseId") || fieldName === CostItem.nameof("labEqDatabaseName")) {
            // if (fieldName === CostItem.nameof("labEqDatabaseName")) {
            //     // this id already got changed, but we want to detect the change later, so put it back 
            //     let newDatabase = this.estimate.labEqDatabases.firstOrDefault(db => db.id == newLabEqDatabaseId);
            //     let oldDatabase = this.estimate.labEqDatabases.firstOrDefault(db => db.name == oldValue);
            //     //newLabEqDatabaseId = costItem.labEqDatabaseId;
            //     oldLabEqDatabaseId = oldDatabase ? oldDatabase.id : "";
            //     costItem.labEqDatabaseId = oldLabEqDatabaseId;
            // } else if (fieldName === CostItem.nameof("labEqDatabaseId")) {
            //   let newDatabase = this.estimate.labEqDatabases.firstOrDefault(db => db.id == newLabEqDatabaseId);
            //   let oldDatabase = this.estimate.labEqDatabases.firstOrDefault(db => db.id == oldValue);
            //   newLabEqDatabaseId = costItem.labEqDatabaseId;
            //   oldLabEqDatabaseId = oldDatabase ? oldDatabase.id : "";
            // }

            if ( ! newLabEqDatabaseId) {
                costItem.labEqRateTableName = "";
                costItem.labEqRateTableColumnName = "";
                costItem.code = "";            
            } else {
                const selectedCrewOrFleet = labEqCrewsFleets.getByKeys([newLabEqDatabaseId, costItem.code]);
                if ( ! selectedCrewOrFleet) {
                    costItem.code = "";            
                }

                let selectedRateTable: LabEqRateTable;
                if ( ! costItem.labEqRateTableName) {
                    if (autoSelectIfOnlyOne) {
                      const labEqRateTablesThisDatabase = labEqRateTables.filter(rt => rt.databaseId === newLabEqDatabaseId);
                      if (labEqRateTablesThisDatabase.length === 1) {
                          selectedRateTable = labEqRateTablesThisDatabase[0]; 
                      }
                    }
                } else {
                    selectedRateTable = labEqRateTables.getByKeys([newLabEqDatabaseId, costItem.labEqRateTableName]);
                    if ( ! selectedRateTable) {
                      if (autoSelectIfOnlyOne) {
                        const labEqRateTablesThisDatabase = labEqRateTables.filter(rt => rt.databaseId === newLabEqDatabaseId);
                        if (labEqRateTablesThisDatabase.length === 1) {
                            selectedRateTable = labEqRateTablesThisDatabase[0]; 
                        }
                      }
                    }            
                }

                if ( ! selectedRateTable) {
                    costItem.labEqRateTableName = "";            
                    costItem.labEqRateTableColumnName = "";
                } else {
                    let selectedColumn: LabEqRateTableBaseColumn;
                    costItem.labEqRateTableName = selectedRateTable.name;

                    if ( ! costItem.labEqRateTableColumnName) {
                      if (autoSelectIfOnlyOne) {
                        if (selectedRateTable.baseRateColumns.length === 1)
                          selectedColumn = selectedRateTable.baseRateColumns[0];
                      } 
                    } else {
                        selectedColumn = selectedRateTable.baseRateColumns.firstOrDefault(bcr => bcr.name == costItem.labEqRateTableColumnName);
                    }

                    if (selectedColumn) {
                        costItem.labEqRateTableColumnName = selectedColumn.name; 
                    } else {
                        costItem.labEqRateTableColumnName = "";
                    }
                }
            }
        } else if (fieldName === CostItem.nameof("labEqRateTableName")) {
            if ( ! costItem.labEqRateTableName) {
                costItem.labEqRateTableColumnName = "";
            } else {
                const selectedRateTable = labEqRateTables.getByKeys([newLabEqDatabaseId, costItem.labEqRateTableName]);
                if ( ! selectedRateTable) {
                    costItem.labEqRateTableColumnName = "";
                } else {
                    let selectedColumn: LabEqRateTableBaseColumn;
                    if ( ! costItem.labEqRateTableColumnName && selectedRateTable.baseRateColumns.length === 1) {
                        // TODO: is this a reasonable idea?  If only one base rate column in this rateTable, just choose it for the user?
                        selectedColumn = selectedRateTable.baseRateColumns[0]; 
                    } else if (costItem.labEqRateTableColumnName) {
                        selectedColumn = selectedRateTable.baseRateColumns.firstOrDefault(bcr => bcr.name == costItem.labEqRateTableColumnName);
                    }

                    if (selectedColumn) {
                        costItem.labEqRateTableColumnName = selectedColumn.name; 
                    } else {
                        costItem.labEqRateTableColumnName = "";
                    }
                }
            }
        } 

        // The current rule is that is we do not have a complete set, do not change the rate.
        // Another option would be to change the rateto zero, but we are not doing that
        if ( ! (costItem.code && newLabEqDatabaseId && costItem.labEqRateTableName && costItem.labEqRateTableColumnName))
            return false;

        return costItem.labEqRecalculateRate(labEqDatabases, labEqCrewsFleets, labEqRateTables, labEqRateTableMembers);
    }

    labEqRecalculateRate(labEqDatabases: Enumerable<LabEqDatabase>, labEqCrewsFleets: Enumerable<LabEqCrewOrFleet>, labEqRateTables: Enumerable<LabEqRateTable>, labEqRateTableMembers: Enumerable<LabEqRateTableMember>) {
        let costItem = this;
        let crewRate = 0;
        let compositeRate = 0;
        let crewQuantity = 0;
        let hadConsistentFields = false;
        let selectedDatabase = labEqDatabases.firstOrDefault(db => db.id == costItem.labEqDatabaseId);

        if (selectedDatabase) {
            const selectedCrewOrFleet = labEqCrewsFleets.firstOrDefault(cf => cf.databaseId == costItem.labEqDatabaseId && cf.code === costItem.code);
            if (selectedCrewOrFleet) {
                const selectedRateTable = labEqRateTables.firstOrDefault(rt => rt.databaseId == costItem.labEqDatabaseId && rt.name === costItem.labEqRateTableName);
                if (selectedRateTable) {
                    let selectedColumn = selectedRateTable.baseRateColumns.firstOrDefault(bcr => bcr.name == costItem.labEqRateTableColumnName);
                    if (selectedColumn) {
                        const columnIndex = selectedRateTable.baseRateColumns.findIndex(c => c.name === selectedColumn.name);

                        hadConsistentFields = true;  // yay!

                        selectedCrewOrFleet.crewMembers.forEach(crewMember => {
                            const rateTableMember = labEqRateTableMembers.firstOrDefault(mem => mem.rateTableId == selectedRateTable.id && mem.tradeId == crewMember.tradeId);
                            const tradeRate = rateTableMember && columnIndex >= 0 ? rateTableMember.memberBaseRates[columnIndex].totalRate : 0;
                            const totalRate = tradeRate * crewMember.quantity;

                            crewRate += totalRate;
                            crewQuantity += crewMember.quantity;
                        });

                        if (crewQuantity)
                            compositeRate = crewRate / crewQuantity;

                        crewRate = Math.round(crewRate * 100) / 100;
                        compositeRate = Math.round(compositeRate * 100) / 100;
                    }
                }
            }
        }

        const rateWasChanged = hadConsistentFields && costItem.rate !== compositeRate;
        if (rateWasChanged)
            costItem.rate = compositeRate;

        return rateWasChanged;
    }


    // This code was copied over from the server and converted to TypeScript.  Aditionally, this code
    // presumes the field has already been changed and thus this method does not receive the new
    // value to apply.  Also
    public recalcCostItemValueChange(estimateItem: EstimateItem, fieldName: string, changeMethod: string, oldValue?: any): TrackableChangeUpdate {
        const takeoffQuantityAdjusted = Undefined.toValue(estimateItem.takeoffQuantityAdjusted, 0);
        const costItem = this.cloneForCalculation();
        const costTypeFlags = costItem.costType.costTypeFlags;
        const changedFromZero = costItem[fieldName] !== 0 && ! oldValue;
        const changedToZero = costItem[fieldName] === 0 && !! oldValue;
        const isCostItemPopulated = costItem.isCostItemPopulated;

        let oldFlagValue = 0;
        let newFlagValue = 0;

        // console.log("changing: " + fieldName + "    costTypeFlags:" + costTypeFlags );
        // console.log(" ---- before ---- ");
        // this.dumpNumericFields("before: ", costItem);

        try {
            if (CostItem.isLabEqFieldName(fieldName)) {
              const newValue = this[fieldName];
              this[fieldName] = oldValue;
              costItem[fieldName] = newValue;
            // see if this fields is a labEq field that recalcs rate, if so recalc from that rate
              if (costItem.recalcOnLabEqChange(fieldName, oldValue))
                  fieldName = CostItem.nameof("rate");
            }

            switch (fieldName) {
                case CostItem.nameof("rate"): {
                    //costItem.rate = value;
                    costItem.rateAdjusted = costItem.calculateAdjustedCostFromBase(costItem.rate);
                    costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                    costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;

                    if (costItem.conversion === 0 && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
                        if (costItem.isCostItemPopulated) {
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        } else {
                            costItem.quantity = 0;
                            costItem.quantityAdjusted = 0;
                        }
                    }

                    break;
                }

                case CostItem.nameof("rateAdjusted"): {
                    //costItem.rateAdjusted = value;
                    costItem.rate = costItem.calculateBaseCostFromAdjusted(costItem.rateAdjusted);
                    costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                    costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;

                    if (costItem.conversion === 0 && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
                        if (costItem.isCostItemPopulated) {
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        } else {
                            costItem.quantity = 0;
                            costItem.quantityAdjusted = 0;
                        }
                    }

                    break;
                }

                case CostItem.nameof("conversionInverted"):
                case CostItem.nameof("conversionByUnit"):
                case CostItem.nameof("conversion"): {
                    //costItem.conversion = value;
                    if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
                        if (isCostItemPopulated) {
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);                        
                            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));                        
                            if (costItem.rate === 0 && costItem.unitCost && costItem.quantity) {
                                costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                                costItem.rateAdjusted = costItem.calculateAdjustedCostFromBase(costItem.rate);
                            }
                        } else {
                            // user is in the process of turning off the material, so lets help them
                            costItem.quantity = 0;
                            costItem.quantityAdjusted = 0;
                            costItem.conversionAdjusted = costItem.conversion;
                        }
                    } else {
                        costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
                        costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                        costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                    }

                    if (costItem.rate !== 0) {
                        costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    }

                    break;
                }

                case CostItem.nameof("conversionAdjustedInverted"):
                case CostItem.nameof("conversionAdjustedByUnit"):
                case CostItem.nameof("conversionAdjusted"): {
                    if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
                      costItem.conversion = costItem.conversionAdjusted ? costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted) : 0;
                      const conversion = costItem.conversion ? costItem.conversion : 1;
                      const conversionAdjusted = costItem.conversionAdjusted ? costItem.conversionAdjusted : 1;

                        // we will push change only to waste
                        //if (costItem.conversionAdjusted === 0 && costItem.quantityAdjustment) {
                        //    costItem.quantityAdjustment = 0;
                        //} else {
                            costItem.quantityAdjustment = CostItem.calculateAdjustment(conversionAdjusted, conversion, costItem.quantityAdjustmentMethod);
                        //}

                        if (costItem.isCostItemPopulated) {
                            costItem.quantity = takeoffQuantityAdjusted * conversion;
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        } else {
                            costItem.quantity = 0;
                            costItem.quantityAdjusted = 0;                          
                        }
                    } else {
                        costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                        costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                        costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                    }

                    if (costItem.rate !== 0) {
                        costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    } else if (costItem.quantity && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                    }

                    break;
                }

                case CostItem.nameof("costAdjustment"): {
                    // this should be handled elesewhere to prevent us from ever getting here
                    if (costItem.costAdjustmentMethod === AdjustmentMethod.MarginPercent && costItem.costAdjustment >= 100)
                        return undefined; //not allowed

                    costItem.rateAdjusted = costItem.calculateAdjustedCostFromBase(costItem.rate);
                    costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;

                    break;
                }

                case CostItem.nameof("costAdjustmentMethod"): {
                    const costAdjustmentMethod = costItem.costAdjustmentMethod;
                    // this should be handled elesewhere to prevent us from ever getting here
                    if (costAdjustmentMethod === AdjustmentMethod.MarginPercent && costItem.costAdjustment >= 100) {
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

                case CostItem.nameof("quantity"): {
                    // if (takeoffQuantityAdjusted == 0) {
                    //     estimateItem.forceTakeoffQuantityToOne(changeMethod);
                    //     takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
                    // }

                    // this should be handled elsewhere to prevent us from ever getting here
                    if (takeoffQuantityAdjusted === 0)
                        return undefined;

                    costItem.conversion = costItem.quantity / takeoffQuantityAdjusted;
                    costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
                    costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);

                    if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
                        if (isCostItemPopulated && ! costItem.quantity) {
                            costItem.rate = 0;
                            costItem.rateAdjusted = 0;
                            costItem.quantityAdjustment = 0;

                            // costItem.unitCost = 0;
                            // costItem.unitCostAdjusted = 0;
                            // costItem.total = 0;
                            // costItem.totalAdjusted = 0;
                        }
                    }

                    if (costItem.rate !== 0) {
                        costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    } else if (costItem.quantity && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                    }

                    break;
                }

                case CostItem.nameof("quantityAdjusted"): {

                    // this should be handled elesewhere to prevent us from ever getting here
                    if (takeoffQuantityAdjusted === 0) {
                      console.log("recalcCostItemValueChange - exiting early on field: " + fieldName);                     
                      return undefined;
                    }

                    if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        // if we are zeroing material With Waste and the item is not a material item, then presume the user is clearing out this item
                        if ( ! isCostItemPopulated && costItem.quantityAdjusted === 0) {
                          costItem.quantity = 0;
                          costItem.quantityAdjustment = 0;
                          costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                          if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
                              if (costItem.conversion === 1)
                                  costItem.conversion = 0;
                              if (costItem.conversionAdjusted === 1)
                                  costItem.conversionAdjusted = 0;
                          }
                        } else {
                          // back-calc waste 
                          //const matTakeoffQty = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                          costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                          costItem.quantityAdjustment = CostItem.calculateAdjustment(costItem.quantityAdjusted, costItem.quantity, this.quantityAdjustmentMethod);
                          costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                          /*CostItem.debugAlertIfDiff(
                              takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags), 
                              costItem.quantityAdjusted, 
                              "quantityAdjusted diff ways of calc not matching, when changed quantity");*/
                        }
                    } else {
                        costItem.conversionAdjusted = costItem.quantityAdjusted / takeoffQuantityAdjusted;
                        costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                        costItem.quantity = costItem.calculateBaseQuantityFromAdjusted(costItem.quantityAdjusted);                        
                    }

                    if (costItem.rate !== 0) {
                        let conversionAdjusted = CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        if (costItem.conversionAdjusted === 0 && costItem.quantityAdjustment !== 0 && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne))
                          conversionAdjusted = 0;

                        costItem.unitCost = costItem.rate * conversionAdjusted;
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                      } else if (costItem.quantity && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                    }

                    break;
                }

                case CostItem.nameof("quantityAdjustment"): {
                    //let quantityAdjustment = value;
                    const quantityAdjustment = costItem.quantityAdjustment;

                    // this should be handled elesewhere to prevent us from ever getting here
                    if (costItem.quantityAdjustmentMethod === AdjustmentMethod.MarginPercent && quantityAdjustment >= 100) {
                        console.log("recalcCostItemValueChange - exiting early on field: " + fieldName);                     
                        return undefined; //not allowed
                    }

                    costItem.quantityAdjustment = quantityAdjustment;

                    const conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                    if (conversionAdjusted === 1 && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne))
                        costItem.conversionAdjusted = 0;
                    else
                        costItem.conversionAdjusted = conversionAdjusted;

                    costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                    costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);

                    if (costItem.rate !== 0) {
                        costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    } else if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                    }
                    break;
                }

                case CostItem.nameof("quantityAdjustmentMethod"): {
                    //let quantityAdjustmentMethod = value;
                    const quantityAdjustmentMethod = costItem.quantityAdjustmentMethod;

                    if (quantityAdjustmentMethod === AdjustmentMethod.MarginPercent && costItem.quantityAdjustment >= 100) {
                        //needTotalsPageRecalc = true;
                        costItem.quantityAdjustment = 0;
                    }

                    costItem.quantityAdjustmentMethod = quantityAdjustmentMethod;
                    const conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                    if (costItem.conversionAdjusted === 1 && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne))
                        costItem.conversionAdjusted = 0;
                    else
                        costItem.conversionAdjusted = conversionAdjusted;

                    costItem.quantityAdjusted = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                    if (costItem.rate !== 0) {
                        costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                        costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                        costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                        costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    }
                    break;
                }

                case CostItem.nameof("total"): {
                    // this should be handled elesewhere to prevent us from ever getting here
                    if (takeoffQuantityAdjusted === 0) {
                      console.log("recalcCostItemValueChange - exiting early on field: " + fieldName);                     
                      return undefined;
                    }

                    costItem.unitCost = costItem.total / takeoffQuantityAdjusted;
                    costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    if (!costItem.unitCostAdjusted) {
                        costItem.quantityAdjusted = 0;
                        costItem.quantity = 0;
                        costItem.rate = 0;
                        costItem.rateAdjusted = 0;
                        costItem.conversion = 0;
                        if (costItem.quantityAdjustment)
                            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                        else
                            costItem.conversionAdjusted = costItem.conversion;
                    }

                    if (costItem.rate) {//} != 0 &&
                        //costItem.conversionAdjusted != 0) {
                        if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                            costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        } else {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        }
                    } else if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc) && (costItem.quantity || costItem.quantityAdjustment)) {
                      costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                      costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                    }
                    break;
                }

                case CostItem.nameof("totalAdjusted"): {
                    // this should be handled elesewhere to prevent us from ever getting here
                    if (takeoffQuantityAdjusted === 0) {
                      console.log("recalcCostItemValueChange - exiting early on field: " + fieldName);                     
                      return undefined;
                    }

                    costItem.unitCostAdjusted = costItem.totalAdjusted / takeoffQuantityAdjusted;
                    costItem.unitCost = costItem.calculateBaseCostFromAdjusted(costItem.unitCostAdjusted);
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                    if (!costItem.unitCostAdjusted) {
                        costItem.quantityAdjusted = 0;
                        costItem.quantity = 0;
                        costItem.rate = 0;
                        costItem.rateAdjusted = 0;
                        costItem.conversion = 0;
                        if (costItem.quantityAdjustment)
                            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                        else
                            costItem.conversionAdjusted = costItem.conversion;
                    }

                    if (costItem.rate !== 0) {//} &&
                        //costItem.conversionAdjusted != 0) {
                        if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                            costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        } else {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        }
                    } else if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc) && (costItem.quantity || costItem.quantityAdjustment)) {
                      costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                      costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                    }
                    break;
                }

                case CostItem.nameof("conversionUnit"): {
                    // no change actually happens to any data, this is just the display mode
                    oldFlagValue = oldValue ===  ConversionUnitKey.TimePerQty ? CostItemFlags.None : CostItemFlags.showConversionInverted;
                    newFlagValue = costItem.flags;
                    break;
                }
  
                case CostItem.nameof("unit"): {
                    // I don't think we should ever calculate the conversion on unit change, we can not reliable know the
                    // subtleties of material conversion, the user will always have to enter what makes sense based on the situation 

                    // let newValue = costItem.unit;
                    // const oldUnit = estimateItem.estimate.units.getByKey(oldValue);
                    // const newUnit = estimateItem.estimate.units.getByKey(newValue);
                    // if (oldUnit && newUnit && oldUnit.unitTypeDisplayName === newUnit.unitTypeDisplayName) {
                    //     const factor = (oldUnit.convertMultiply / oldUnit.convertDivide) / (newUnit.convertMultiply / newUnit.convertDivide);
                    //     if (factor !== 1.0 && costItem.rate !== 0) {
                    //         costItem.rate /= factor;
                    //         costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                    //         costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                    //         costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                    //         costItem.quantityAdjusted = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                    //         //notice that the costItem's unitCost does not change in this case
                    //     }
                    // }
                    break;
                }

                case CostItem.nameof("unitCost"): {
                    costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;

                    if (!costItem.unitCostAdjusted) {
                        costItem.quantity = 0;
                        costItem.quantityAdjusted = 0;
                        costItem.rate = 0;
                        costItem.rateAdjusted = 0;
                        costItem.conversion = 0;
                        if (costItem.quantityAdjustment)
                            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                        else
                            costItem.conversionAdjusted = costItem.conversion;
                    }

                    if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        if (costItem.quantityAdjustment)
                          costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                        else
                          costItem.conversionAdjusted = costItem.conversion;

                        if (costItem.rate !== 0 || (changedFromZero && (costItem.conversionAdjusted || costItem.quantityAdjustment))) {
                            costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        }
                    } else {
                        if (costItem.rate !== 0) {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        }
                    }
                    break;
                }

                case CostItem.nameof("unitCostAdjusted"): {
                    costItem.unitCost = costItem.calculateBaseCostFromAdjusted(costItem.unitCostAdjusted);
                    costItem.total = takeoffQuantityAdjusted * costItem.unitCost;
                    costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
                    if (!costItem.unitCostAdjusted) {
                        costItem.quantityAdjusted = 0;
                        costItem.quantity = 0;
                        costItem.rate = 0;
                        costItem.rateAdjusted = 0;
                        costItem.conversion = 0;
                        if (costItem.quantityAdjustment)
                            costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));
                        else
                            costItem.conversionAdjusted = costItem.conversion;
                    }

                    if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionDoNotRecalc)) {
                        if (costItem.rate !== 0 || (changedFromZero && (costItem.conversionAdjusted || costItem.quantityAdjustment))) {
                            costItem.rate = costItem.unitCost / CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
                            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                        }
                    } else {
                        if (costItem.rate !== 0) {
                            costItem.conversionAdjusted = costItem.unitCost / costItem.rate;
                            costItem.conversion = costItem.calculateBaseQuantityFromAdjusted(costItem.conversionAdjusted);
                            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                            costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
                            /*CostItem.debugAlertIfDiff(
                                takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags), 
                                costItem.quantityAdjusted, 
                                "quantityAdjusted diff ways of calc not matching, when changed unitCostAdjusted");*/
                        }
                    }
                    break;
                }

                case CostItem.nameof("code"): 
                case CostItem.nameof("labEqDatabaseId"): 
                case CostItem.nameof("labEqDatabaseName"): 
                case CostItem.nameof("labEqRateTableName"): 
                case CostItem.nameof("labEqRateTableColumnName"): {
                    // these have been handled
                    break;
                }


                default:
                  console.log("recalcCostItemValueChange() - fieldName did not match anything: " + fieldName);
                  return new TrackableChangeUpdate(estimateItem.id, estimateItem.id, estimateItem.typeId, "");

            }
        } catch (error) {
            console.log("recalcCostItemValueChange() - Exception thrown in recalcCostItemValueChange on field:" + fieldName + "error: " + JSON.stringify(error));
        }

        if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
            if (costItem.conversion === 0 && costItem.quantityAdjustment == 0)
                costItem.conversionAdjusted = 0;

            if (costItem.rate || costItem.quantityAdjustment) {
                costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
                costItem.quantityAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.quantity);
            } else {
                costItem.quantity = 0;
                costItem.quantityAdjusted = 0;
            }
        }

        // console.log(" ---- after ---- ");
        // this.dumpNumericFields("after: ", costItem);

        // clear gross values, to be calculated by totals page
        // This seems reasonable to me rather than leaving the outdated values around til TP calc done
        // This also solves MEPTW-3540.  Otherwise, we will need to come up with something diff
        // to solve that
        // if (costItem.unitCostAdjusted !== this.unitCostAdjusted)
        //     costItem.grossUnitCost = 0;

        // if (costItem.totalAdjusted !== this.totalAdjusted)
        //     costItem.grossTotal = 0;
        
        const setGrossValues = 
            fieldName === CostItem.nameof("unitCostAdjusted") || 
            fieldName === CostItem.nameof("totalAdjusted") || 
            costItem.unitCostAdjusted !== this.unitCostAdjusted || 
            costItem.totalAdjusted !== this.totalAdjusted;

        const trackableChangeUpdate = this.getChanges(estimateItem.id, estimateItem.typeId, fieldName, costItem);
        this.applyChanges(trackableChangeUpdate);

        if(oldFlagValue !== newFlagValue){
             trackableChangeUpdate.addFieldChange(CostItem.nameof("flags"), oldFlagValue, newFlagValue);
        }

        if (setGrossValues)
            CostItem.setGrossValues(this);

        return trackableChangeUpdate;
    }

    // private static debugAlertIfDiff(val1: number, val2: number, message: string) {
    //     if (environment.env !== "dev")
    //         return;

    //     if (Math.abs(val1 - val2) > 0.0001) {
    //         //alert(message + " "  + val1 + "   " + val2);
    //         console.log(message + " "  + val1 + "   " + val2);
    //     }
    // }

    // private static debugAlert(message: string) {
    //     if (environment.env !== "dev")
    //         return;

    //     alert(message);
    // }

    public getChanges(id: string, typeId: string, fieldNameChanged: string, costItem: CostItem, fieldNameExclude?: string): TrackableChangeUpdate {
        const trackableChangeUpdate = new TrackableChangeUpdate(id, id, typeId, fieldNameChanged);
        const combined = { ...this, ...costItem };
        const defaultKeys = this.defaultObjectKeys();
        const keys = Object.keys(combined).filter(k => defaultKeys.includes(k));

        keys.forEach(key => {
            const oldValue = this[key];
            const newValue = costItem[key];
            if (key == CostItem.nameof("grossTotal") || key == CostItem.nameof("grossUnitCost")) {
              // skip these
            } else if (oldValue === undefined && (newValue === 0 || newValue === "" || newValue === false)) {
                // nothing to do
            } else if (newValue === undefined && (oldValue === 0 || oldValue === "" || oldValue === false)) {
                // nothing to do
            } else if (key !== fieldNameExclude && oldValue !== newValue) {
                trackableChangeUpdate.addFieldChange(key, oldValue, newValue);
            }
        });

        return trackableChangeUpdate;
    }

    private applyChanges(trackableChangeUpdate: TrackableChangeUpdate): void {
        Object.keys(trackableChangeUpdate.toValues).forEach(key => {
            this[key] = trackableChangeUpdate.toValues[key];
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
            adjustedValue = baseValue * (adjustment === 0 ? 1 : adjustment);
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
            baseValue = adjustedValue / (adjustment === 0 ? 1 : adjustment);
            break;

          case AdjustmentMethod.MarkupPercent: {
            const divideBy = 1 + adjustment / 100;
            if (divideBy !== 0)
                baseValue = adjustedValue / divideBy;
            }
            break;

        case AdjustmentMethod.MarkupAmount:
            baseValue = adjustedValue - adjustment;
            break;

          case AdjustmentMethod.DiscountPercent: {
            const divideBy = 1 - adjustment / 100;
            if (divideBy !== 0)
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

    public static calculateAdjustment(adjValue: number, baseValue: number, method: AdjustmentMethod): number {
        // in case any of these are coming in as undefined rather than 0 (which is allowed in theory)
        baseValue = Undefined.toValue(baseValue, 0);
        adjValue = Undefined.toValue(adjValue, 0);

        method = Undefined.toValue(method, AdjustmentMethod.None);

        let adjustment = 0;

        switch (method) {
        case AdjustmentMethod.Multiply:
            adjustment = baseValue / (adjValue === 0 ? 1 : adjValue);
            break;

        case AdjustmentMethod.MarkupPercent: {
            if (baseValue !== 0)
                adjustment = 100 * (adjValue / baseValue - 1);
            }
            break;

        case AdjustmentMethod.MarkupAmount:
            adjustment  = -(adjValue - baseValue);            
            break;

          case AdjustmentMethod.DiscountPercent: {
            if (baseValue !== 0)
                adjustment = 100 * (adjValue / baseValue + 1);
            }
            break;

        case AdjustmentMethod.DiscountAmount:
            adjustment = adjValue - baseValue;
            break;

        case AdjustmentMethod.MarginPercent:
            // TODO
            //adjValue = baseValue * (1 - adjustment / 100);
            break;
        }

        return adjustment;
    }

    static isNearlyEqual(value1: number, value2: number): boolean {
        const diff = Math.abs(value1 - value2); 
        const nearlySame = (diff < 0.00000001);
        //return nearlySame;

        if ( ! nearlySame)
          return false; 
        else
          return true;     
    }

    // This returns a string identifying the first field found to be inconsistent.
    // If the item appeas consistenty, return empty string
    static calculationIsInconsistentOn(costItem: CostItemBase, costTypeFlags: number, takeoffQuantityAdjusted: number, isGroupRow: boolean): string {
        if (costTypeFlags === undefined) {
            costTypeFlags = 0;
            if (costItem.costCategory === "material")
                costTypeFlags = CostTypeFlags.ConversionZeroIsOne;
        }
        
        const isCostItemPopulated = CostItem.isCostItemPopulated(costItem, costTypeFlags);

        if ( ! (costItem.conversionAdjusted == 0 && costItem.conversion == 0)) {
            if ( ! CostItem.isNearlyEqual(costItem.conversionAdjusted, CostItem.calculateAdjustedFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags), costItem.quantityAdjustment, costItem.quantityAdjustmentMethod))) {
                return CostItem.nameof("conversionAdjusted");
            }
        }

        const checkQty = ! (isGroupRow && FlagField.testFlag(costTypeFlags, CostTypeFlags.QuantityIsNotTotalizable));

        if (checkQty) {
            if (isCostItemPopulated && ! CostItem.isNearlyEqual(costItem.quantity, takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags))) {
                return CostItem.nameof("quantity");
            }

            if (isCostItemPopulated && ! CostItem.isNearlyEqual(costItem.quantityAdjusted, takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags))) {
                return CostItem.nameof("quantityAdjusted");
            }
        }

        if (costItem.rate) {
            if ( ! CostItem.isNearlyEqual(costItem.unitCost, costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags)))
                return CostItem.nameof("unitCost");

            if ( ! CostItem.isNearlyEqual(costItem.unitCostAdjusted, CostItem.calculateAdjustedFromBase(costItem.unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod)))
                return CostItem.nameof("unitCostAdjusted");

            if ( ! CostItem.isNearlyEqual(costItem.total, takeoffQuantityAdjusted * costItem.unitCost))
                return CostItem.nameof("total");

            if ( ! CostItem.isNearlyEqual(costItem.totalAdjusted, takeoffQuantityAdjusted * costItem.unitCostAdjusted))
                return CostItem.nameof("totalAdjusted");
        } else {
            if ( ! CostItem.isNearlyEqual(costItem.unitCostAdjusted, CostItem.calculateAdjustedFromBase(costItem.unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod)))
                return CostItem.nameof("unitCostAdjusted");

            if ( ! isGroupRow) {
                if ( ! CostItem.isNearlyEqual(costItem.total, takeoffQuantityAdjusted * costItem.unitCost))
                    return CostItem.nameof("unitCostAdjusted");

                if ( ! CostItem.isNearlyEqual(costItem.totalAdjusted, takeoffQuantityAdjusted * costItem.unitCostAdjusted))
                    return CostItem.nameof("unitCostAdjusted");
            }
        }

        const defRec = CostItem.defaultRecord();
        const defaultCostItemKeys = Object.keys(defRec);

        defaultCostItemKeys.forEach(key => {
            if (typeof defRec[key] === "number" && isNaN(costItem[key])) {
                return "isNaN(" + key +")";                
            }
        });

        return "";
    }

    // if you just want a boolean telling you if the cost item calculations are consistent, here you go
    calculationIsConsistent(takeoffQuantityAdjusted: number, isGroupRow =  false): boolean {
        const inconsistentFieldName = CostItem.calculationIsInconsistentOn(this, this.costType.costTypeFlags, takeoffQuantityAdjusted, isGroupRow);
        return inconsistentFieldName !== "";
    }

    // this attempts to put a cost item in a consistent state
    repairInconsistentCalculations(isGroupRow: boolean, takeoffQuantityAdjusted?: number): void {
        const breakOnRepairs = false;
        const costItem = this;//.cloneForCalculation();
        const beforeRepairs = this.cloneForCalculation();

        costItem.initializeFromCostType(isGroupRow, takeoffQuantityAdjusted);

/*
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
*/
        if (breakOnRepairs) {
            const defaultRecord = CostItem.defaultRecord();
            const defaultCostItemKeys = this.defaultObjectKeys();

            defaultCostItemKeys.forEach(key => {
                if (defaultRecord[key] === 0) {
                    const before = Undefined.toZero(beforeRepairs[key]);
                    const after = Undefined.toZero(costItem[key]);
                    if (before !== after) {
                        // set a breakpoint here
                        console.log("repairInconsistentCalculations for problem on '" + key + "': " + before + " !== " + after);
                    }
                }
            });
        }
    }

    cloneForCalculation(): CostItem {
        const costItem = new CostItem(this.estimate, this.id);

        costItem.fromDto(this);
        costItem.costType = this.costType;
        // DVR: I am not sure why this was added, but I am commenting it out because costItem.fromDto is the boss
        // costItem.quantity = this.quantity;

        return costItem;
    }

    public initializeFromCostType(isGroupRow: boolean, takeoffQuantityAdjusted?: number): void {
        CostItem.initializeFromCostType(this, this.costType, isGroupRow, takeoffQuantityAdjusted);
    }

/*
    // this is rewritten to more closely match the logic of recalc
    static initializeFromCostType(costItem: CostItemBase, costType: CostType, isGroupRow: boolean, takeoffQuantityAdjusted?: number): void {
        const rate = Undefined.toZero(costItem.rate);
        let costTypeFlags = 0;
        let costAdjustmentMethod = AdjustmentMethod.Multiply;
        let quantityAdjustmentMethod = AdjustmentMethod.Multiply;

        if (costType) {
            costTypeFlags = costType.costTypeFlags;
            costAdjustmentMethod = costType.costAdjustmentMethod;
            quantityAdjustmentMethod = costType.quantityAdjustmentMethod;
        } else {
            // TODO: should not get here!
            const breakpoint = 1;
        }
        const conversion = Undefined.toZero( CostItem.conversionMultiplier(costItem.conversion, costTypeFlags));

        costItem.conversion = conversion;

        costItem.costAdjustmentMethod = costAdjustmentMethod;

        costItem.quantityAdjustmentMethod = quantityAdjustmentMethod;

        //costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(conversion);
        costItem.conversionAdjusted = CostItem.calculateAdjustedFromBase(conversion, costItem.quantityAdjustment, costItem.quantityAdjustmentMethod);

        if (takeoffQuantityAdjusted !== undefined && !isGroupRow) {
            costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(conversion, costTypeFlags);

            costItem.quantityAdjusted = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
        }

        if (rate) {
            costItem.unitCost = rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);

            costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
        }

        const unitCost = Undefined.toZero(costItem.unitCost);

        //costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(unitCost);
        costItem.unitCostAdjusted = CostItem.calculateAdjustedFromBase(unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod);

        if (takeoffQuantityAdjusted !== undefined && !isGroupRow) {

            costItem.total = takeoffQuantityAdjusted * unitCost;

            costItem.totalAdjusted = takeoffQuantityAdjusted * costItem.unitCostAdjusted;
        }
    }
*/

    static initializeFromCostType(costItem: CostItemBase, costType: CostType, isGroupRow: boolean, takeoffQuantityAdjusted?: number): void {
      let costTypeFlags = 0;
      let costAdjustmentMethod = costItem.costAdjustmentMethod ?? AdjustmentMethod.Multiply;
      let quantityAdjustmentMethod = AdjustmentMethod.Multiply;

      if (costType) {
          costTypeFlags = costType.costTypeFlags;
          //costAdjustmentMethod = costType.costAdjustmentMethod ?? AdjustmentMethod.Multiply;
          quantityAdjustmentMethod = costType.quantityAdjustmentMethod ?? AdjustmentMethod.Multiply;
      } else {
          // TODO: should not get here!
          console.log("initializeFromCostType with no costType!!")
          return;
      }
      
      costItem.conversion = Undefined.toZero(costItem.conversion);
      costItem.rate = Undefined.toZero(costItem.rate);
      costItem.rateAdjusted = Undefined.toZero(costItem.rateAdjusted);
      costItem.unitCost = Undefined.toZero(costItem.unitCost);
      costItem.costAdjustment = Undefined.toZero(costItem.costAdjustment);
      costItem.quantity = Undefined.toZero(costItem.quantity);
      costItem.quantityAdjustment = Undefined.toZero(costItem.quantityAdjustment);
      costItem.quantityAdjusted = CostItem.calculateAdjustedFromBase(costItem.quantity, costItem.quantityAdjustment, quantityAdjustmentMethod);

      costItem.costAdjustmentMethod = costAdjustmentMethod;
      costItem.quantityAdjustmentMethod = quantityAdjustmentMethod;
      //if (costItem.conversion === 0 && FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne))
      //  costItem.conversionAdjusted = 0;
      //else
        costItem.conversionAdjusted = CostItem.calculateAdjustedFromBase(CostItem.conversionMultiplier(costItem.conversion, costTypeFlags), costItem.quantityAdjustment, costItem.quantityAdjustmentMethod);
      
      costItem.unitCostAdjusted = CostItem.calculateAdjustedFromBase(costItem.unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod);

      if (! isGroupRow) {

        if (takeoffQuantityAdjusted != undefined) {

          if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
            if (costItem.rate && takeoffQuantityAdjusted && ! costItem.quantity)
                costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
          }
          
          costItem.total = costItem.unitCost * takeoffQuantityAdjusted;
          costItem.totalAdjusted = costItem.unitCostAdjusted * takeoffQuantityAdjusted;
          costItem.quantityAdjusted = CostItem.calculateAdjustedFromBase(costItem.quantity, costItem.quantityAdjustment, costItem.quantityAdjustmentMethod);
        //   CostItem.debugAlertIfDiff(
        //       takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags), 
        //     costItem.quantityAdjusted, 
        //     "quantityAdjusted diff ways of calc not matching, when initialized");
        }

        if (costItem.rate) {
          costItem.unitCost = costItem.rate * CostItem.conversionMultiplier(costItem.conversionAdjusted, costTypeFlags);
          costItem.unitCostAdjusted = CostItem.calculateAdjustedFromBase(costItem.unitCost, costItem.costAdjustment, costItem.costAdjustmentMethod);

          costItem.rateAdjusted = CostItem.calculateAdjustedFromBase(costItem.rate, costItem.costAdjustment, costItem.costAdjustmentMethod);
        }


        if (FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne)) {
          if (costItem.conversion === 0 && costItem.quantityAdjustment == 0)
              costItem.conversionAdjusted = 0;

          if (costItem.rate || costItem.quantityAdjustment) {
              costItem.quantity = takeoffQuantityAdjusted * CostItem.conversionMultiplier(costItem.conversion, costTypeFlags);
              costItem.quantityAdjusted = CostItem.calculateAdjustedFromBase(costItem.quantity, costItem.quantityAdjustment, costItem.quantityAdjustmentMethod);
          } else {
              costItem.quantity = 0;
              costItem.quantityAdjusted = 0;
          }
        }


    } else { // group row are the inverse - the totals are locked down so we back-calc
        if (takeoffQuantityAdjusted) {
            costItem.unitCost = costItem.total / takeoffQuantityAdjusted;
            costItem.unitCostAdjusted = costItem.totalAdjusted / takeoffQuantityAdjusted;
            costItem.conversion = costItem.quantity / takeoffQuantityAdjusted;
            costItem.conversionAdjusted = costItem.quantityAdjusted / takeoffQuantityAdjusted;

            if (FlagField.testFlag(costTypeFlags, CostTypeFlags.HasRate) && costItem.quantity) {
                costItem.rate = costItem.total / costItem.quantity;
                costItem.rateAdjusted = costItem.totalAdjusted / costItem.quantity;
            }
        } else {
            costItem.unitCost = 0;
            costItem.unitCostAdjusted = 0;
            costItem.conversion = 0;
            costItem.conversionAdjusted = 0;
        }

        costItem.quantityAdjustment = 0;

        // we can show an effective Labor/Equip/Subs Factor
        if (CostType.hasHours(costType) && costItem.quantity && costItem.quantityAdjusted != costItem.quantity) {
            costItem.quantityAdjustment = costItem.quantityAdjusted/costItem.quantity;
        }

        // we can show an effective cost adjustment
        if (costItem.unitCost && costItem.unitCostAdjusted !== costItem.unitCost) {
            costItem.costAdjustment = costItem.unitCostAdjusted/costItem.unitCost;
        }
      }

      CostItem.setGrossValues(costItem);
    }


    toSparse(): void {
        const defaultCostItem = CostItem.defaultRecord();
        const defaultCostItemKeys = this.defaultObjectKeys();

        defaultCostItemKeys.forEach(key => {
            if (this[key] === defaultCostItem[key] && (defaultCostItem[key] === 0 || defaultCostItem[key] === "" || defaultCostItem[key] === false))
                delete(this[key]);
        });
    }

    private _isCostItemPopulatedGroupRow: boolean;

    set isCostItemPopulated(value: boolean) {
      if (this.estimateItem && ! (this.estimateItem.isNormalItem || this.estimateItem.isAssemblyHeader))
          this._isCostItemPopulatedGroupRow = value;
    }

    // this is sort of the equivalent of IsLaborItem(), IsMaterialItem(), etc,
    get isCostItemPopulated(): boolean {
        if (this.estimateItem && ! (this.estimateItem.isNormalItem || this.estimateItem.isAssemblyHeader))
          return this._isCostItemPopulatedGroupRow;

        return CostItem.isCostItemPopulated(this, this.costType ? this.costType.costTypeFlags : CostItem.defaultCostCategoryFlags(this.costCategory));
    }

    static isCostItemPopulated(costItem: CostItemBase, costTypeFlags: number): boolean {
        const conversion = Undefined.toZero(costItem.conversion);
        const rate = Undefined.toZero(costItem.rate);
        const unitCost = Undefined.toZero(costItem.unitCost);


        // // The tests in WinEst are:
        // //      All Cost Types: UnitPrice or Total not zero
        // //      Labor and Equip: or Prod not zero
        // //      Material: or Matprice not zero or item is attached to a Supplier WBS
        // //      Subs: or item is attached to a Subcontractor WBS

        // Actually, will do well with below instead of the above tests

        if (unitCost)
          return true;

        // MatPrice, (rate), LaborEquipRate
        if (rate) {
          return true;
        }

        // Pondering the meaning of conversion when CostTypeFlags.ConversionZeroIsOne is turned on: 
        // 1) a conversion of 0 means the same as a conversion of 1.
        // 2) thus conversion of 0 does not really tell you anything about this costItem
        // 3) Thus we should not consider conversion at all when deciding if this item is 'populated'
        //if ( ! FlagField.testFlag(costTypeFlags, CostTypeFlags.ConversionZeroIsOne) && conversion)
        //  return true;
        // After more thinking, tis is more trouble than it is worth.  Presense of a non-zero converion even on ConversionZeroIsOne implies populated 
        
        // MatConversion, LaborEquipSubsProd
        if (conversion) {
          return true;
        }

        if (costItem.quantityAdjustment && costItem.quantityAdjustmentMethod !== AdjustmentMethod.None && costItem.quantityAdjustmentMethod !== AdjustmentMethod.Multiply) {
          return true;
        }

        if (costItem.code || costItem.labEqDatabaseId || costItem.labEqRateTableName || costItem.labEqRateTableName) {
          return true;
        }

        //TODO: will we have the concept of a Material Supplier  WBS and a Subcontractor WBS?  If so, adjustments should be made...

        return false;
    }

    // empty is not exactly ! populated
    // we are trying to catch items here that the user has never filled out
    get isCostItemEmpty(): boolean {
        return CostItem.isCostItemEmpty(this);
    }

    // empty is not exactly ! populated
    // we are trying to catch items here that the user has never filled out
    static isCostItemEmpty(costItem: CostItemBase) {
        let empty = true;

        if (costItem.conversion || costItem.rate || costItem.unitCost) { 
            empty = false;
        } else if (costItem.quantity || costItem.costAdjustment || costItem.quantityAdjustment || costItem.unit) {
            empty = false;
        } else if (costItem.flags) {
            empty = false;
        } else if (costItem.code) {
            empty = false;
        }

        return empty;
    }
}
