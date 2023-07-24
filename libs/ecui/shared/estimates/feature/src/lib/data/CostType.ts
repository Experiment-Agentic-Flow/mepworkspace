import { EstimatingEntity } from './TwineRec'
import { Estimate } from './Estimate'
import { CostItem } from './CostItem'
import { TrackableChangeUpdate, ViewRecParent } from '@hcworkspace/ecui/ui-common'
import { FieldValueRec, FlagField } from "@hcworkspace/ecui/utils-common";
import { RepositoryById } from  "@hcworkspace/ecui/utils-common";
import { TypeId } from './TypeId'
import { CostType as CostTypeVM, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeFlags, CostCategory } from '@hcworkspace/ecui/shared/cost-library/data-access'

// tslint:disable:member-ordering

export class CostTypeBase extends EstimatingEntity {
    public name: string;
    public code: string;
    public conversionFlags: number; // need to rename to costTypeFlags

    public quantityAdjustmentMethod: number;
    public costAdjustmentMethod: number;

    public displayNameCode: string;
    public displayNameLabEqDatabaseName: string;
    public displayNameLabEqRateTableName: string;
    public displayNameLabEqRateTableColumnName: string;
    public displayNameConversion: string;
    public displayNameConversionAdjusted: string;
    public displayNameConversionUnit: string;
    public displayNameQuantity: string;
    public displayNameQuantityAdjustment: string;
    public displayNameQuantityAdjustmentMethod: string;
    public displayNameQuantityAdjusted: string;
    public displayNameUnit: string;
    public displayNameRate: string;
    public displayNameCostAdjustment: string;
    public displayNameCostAdjustmentMethod: string;
    public displayNameRateAdjusted: string;
    public displayNameUnitCost: string;
    public displayNameUnitCostAdjusted: string;
    public displayNameTotal: string;
    public displayNameTotalAdjusted: string;
    public displayNameGrossUnitCost: string;
    public displayNameGrossTotal: string;
    public iconName: string;
    public costCategory: string;
}

export class CostType extends CostTypeBase implements FieldValueRec, ViewRecParent {
    static typeId = TypeId.CostType;
    static nameof = (name: keyof CostType) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "Cost Type"; // TODO: nomenclature // only for debugging, at this point.
    //static serverRoute = "estimating/estimatecosttypes";

    // this is the list of all costItems in the estimate, excluding those that are part of assembly headers or totalling group rows.
    // So any value in these cost items is contributing to the total for the estimate.
    public costItems: RepositoryById<CostItem>;

    public estimate: Estimate;

    constructor(estimateOrEstimateId: string | Estimate, id: string, name: string, code: string, costTypeFlags?: CostTypeFlags) {
        super(estimateOrEstimateId, CostType.typeId, id)

        this.name = name || "";
        this.code = code ? code : this.name.toIdentifier();
        this.costTypeFlags = costTypeFlags;

        this.initialize();
    }

    private initialize() {
        //DVRBCB if (!this.costItems)
            this.costItems = new RepositoryById<CostItem>(ci => this.addCostItem(this, ci), ci => this.removeCostItem(this, ci));

        // TODO: move iconName and costCategory into CostType so we don't need to go to the template
        // TODO: Uncomment if used
        /*if (!this.iconName || !this.costCategory) {
            const dto = this.toDto() as CostTypeDto;
            const template = CostTypeTemplates.matchTemplate(dto);
            console.log("DW initialize", template)
            if (template && template.iconName && !this.iconName)
                this.iconName = template.iconName
            if (template && template.costCategory && !this.costCategory)
                this.costCategory = template.costCategory
        }*/
    }

    // static promoteJSONRec(record: object, estimate: Estimate | undefined): CostType {
    //     let costType = record as CostType;

    //     if (typeof (record["id"]) == "number")
    //         record["id"] = record["id"].toString();

    //     Object.setPrototypeOf(costType, CostType.prototype);

    //     if (estimate != undefined) {
    //         costType.estimate = estimate;
    //         costType.estimateId = estimate.id;
    //     }

    //     costType.typeId = CostType.typeId;
    //     //costType.groupType = ViewRecGroupType.None;

    //     costType.initialize()

    //     return costType;
    // }

    private static defaultCostType: CostType;
    private static defaultCostTypeObject: object;

    // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
    // also a record that contains only the basic fields (be they properties or actual field)).
    // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultObhect to get a list of field names.

    private static setUpCostTypeDefaults() {
        const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
        const defaultRec = { ...defaultEstimatingEntity } as CostType;
        const defaultObject = {};
        Object.assign(defaultObject, EstimatingEntity.defaultObject());

        Object.setPrototypeOf(defaultRec, CostType.prototype);

        defaultObject[CostType.nameof("id")] = "";
        defaultObject[CostType.nameof("estimateId")] = "";

        defaultObject[CostType.nameof("name")] = "";
        defaultObject[CostType.nameof("code")] = "";
        defaultObject[CostType.nameof("conversionFlags")] = 0;

        defaultObject[CostType.nameof("quantityAdjustmentMethod")] = 0;
        defaultObject[CostType.nameof("costAdjustmentMethod")] = 0;

        defaultObject[CostType.nameof("iconName")] = "";
        defaultObject[CostType.nameof("costCategory")] = "";
        defaultObject[CostType.nameof("order")] = 0;

        defaultObject[CostType.nameof("displayNameConversion")] = "";
        defaultObject[CostType.nameof("displayNameConversionAdjusted")] = "";
        defaultObject[CostType.nameof("displayNameConversionUnit")] = "";

        defaultObject[CostType.nameof("displayNameCode")] = "";
        defaultObject[CostType.nameof("displayNameLabEqDatabaseName")] = "";
        defaultObject[CostType.nameof("displayNameLabEqRateTableName")] = "";
        defaultObject[CostType.nameof("displayNameLabEqRateTableColumnName")] = "";
        defaultObject[CostType.nameof("displayNameQuantity")] = "";
        defaultObject[CostType.nameof("displayNameQuantityAdjustment")] = "";
        defaultObject[CostType.nameof("displayNameQuantityAdjustmentMethod")] = "";
        defaultObject[CostType.nameof("displayNameQuantityAdjusted")] = "";
        defaultObject[CostType.nameof("displayNameUnit")] = "";
        defaultObject[CostType.nameof("displayNameRate")] = "";
        defaultObject[CostType.nameof("displayNameCostAdjustment")] = "";
        defaultObject[CostType.nameof("displayNameCostAdjustmentMethod")] = "";
        defaultObject[CostType.nameof("displayNameRateAdjusted")] = "";
        defaultObject[CostType.nameof("displayNameUnitCost")] = "";
        defaultObject[CostType.nameof("displayNameUnitCostAdjusted")] = "";
        defaultObject[CostType.nameof("displayNameTotal")] = "";
        defaultObject[CostType.nameof("displayNameTotalAdjusted")] = "";
        defaultObject[CostType.nameof("displayNameGrossUnitCost")] = "";
        defaultObject[CostType.nameof("displayNameGrossTotal")] = "";

        Object.assign(defaultRec, defaultObject);
        CostType.defaultCostType = defaultRec;
        CostType.defaultCostTypeObject = defaultObject;
    }

    // Mainly for UT
    static resetDefaults() {
        CostType.defaultCostType = undefined;
        CostType.defaultCostTypeObject = undefined;
    }

    static defaultRecord(): CostType {
        if (CostType.defaultCostType === undefined)
            CostType.setUpCostTypeDefaults();

        return CostType.defaultCostType;
    }

    /* Uncomment if used
    static defaultObject(): object {
        if (CostType.defaultCostTypeObject === undefined)
            CostType.setUpCostTypeDefaults();

        return CostType.defaultCostTypeObject;
    }*/

    static defaultObjectKeys(): string[] {
        if (CostType.defaultCostTypeObject === undefined)
            CostType.setUpCostTypeDefaults();

        return Object.keys(CostType.defaultCostTypeObject);
    }

    defaultObjectKeys(): string[] {
        return CostType.defaultObjectKeys();
    }

    toDto(sparse: boolean = false): object {
        const dto: any = {};
        const defaultCostType = CostType.defaultRecord();
        const defaultCostTypeKeys = this.defaultObjectKeys();

        defaultCostTypeKeys.forEach(key => {
            if (this[key] !== undefined)
                dto[key] = this[key];
            else if (!sparse)
                dto[key] = defaultCostType[key];
        });

        return dto;
    }
    // tslint:disable: no-bitwise

    fromDto(dto: object, sparse: boolean = false): void {
        const defaultCostType = CostType.defaultRecord();
        const defaultCostTypeKeys = this.defaultObjectKeys();

        defaultCostTypeKeys.forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse)
                this[key] = defaultCostType[key];
        });


        if ( ! this.costCategory) {
            this.costCategory = CostType.iconNameToCostCategory(this.iconName);
        }

        // TODO: remove this hack at some point, we added a flag that existing costTypes don't have set
        if ( this.displayNameCostAdjustment === "Adjustment") {
            this.displayNameCostAdjustment = "Cost Adjustment";
        }

        if ( ! this.displayNameCostAdjustmentMethod) {
          this.displayNameCostAdjustment = "Adjustment Method";
        }        

        // TODO: remove this when displayNameConversionUnit is established
        if (this.costCategory === "labor" || this.costCategory === "equipment" || this.costCategory === "subcontractor")
            this.displayNameConversionUnit = "Productivity Unit";

        // TODO: remove this hack at some point, we added a flag that existing costTypes don't have set
        // TODO: Uncomment if used
        if (this.isMaterialCostType && (this.conversionFlags & CostTypeFlags.QuantityIsNotTotalizable) === 0) {
            this.conversionFlags = this.conversionFlags | CostTypeFlags.QuantityIsNotTotalizable;
        }

        // TODO: remove this hack at some point, we added a flag that existing costTypes don't have set
        if (this.isMaterialCostType && (this.conversionFlags & CostTypeFlags.HasUnit) === 0) {
            this.conversionFlags = this.conversionFlags | CostTypeFlags.HasUnit;
        }

        // TODO: remove this hack at some point, we added a flag that existing costTypes don't have set
        if (this.isLaborCostType && (this.conversionFlags & CostTypeFlags.HasRate) === 0) {
            this.conversionFlags = this.conversionFlags | CostTypeFlags.HasRate;
        }

        // TODO: remove this hack at some point, we added a flag that existing costTypes don't have set
        if (this.isEquipmentCostType && (this.conversionFlags & CostTypeFlags.HasRate) === 0) {
            this.conversionFlags = this.conversionFlags | CostTypeFlags.HasRate;
        }
    }

    // tslint:disable-next-line: member-ordering
    static decomposeCostKey(key: string): string[] {
      return key.split("@");
    }
        
    public getAllChildren(typeId: string): CostItem[] {
        return this.costItems.getAll();
    }

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    // public get isIncomplete(): boolean {
    //     const noCode = this.code === undefined || this.code === null || this.code === "";

    //     return noCode;
    // }

    // transitional until we fix some names
    get costTypeFlags() {
         return this.conversionFlags;
    }

    set costTypeFlags(value: number) {
         this.conversionFlags = value;
    }

    get typeDisplayName(): string {
        return CostType.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return CostType.serverRoute;
    // }

    get isDefaultType(): boolean {
        return FlagField.testFlag(this.costTypeFlags, CostTypeFlags.IsDefaultCostType);
    }

    set isDefaultType(value: boolean) {
        if (value)
            this.costTypeFlags = FlagField.setFlag(this.costTypeFlags, CostTypeFlags.IsDefaultCostType);
        else
            this.costTypeFlags = FlagField.clearFlag(this.costTypeFlags, CostTypeFlags.IsDefaultCostType);
    }

    private addCostItem(costType: CostType, costItem: CostItem): void {
        if (costType && costItem)
          costType.initializeCostItem(costItem);
    }

    public removeCostItem(costType: CostType, costItem: CostItem): void {
    }

    public initializeCostItem(costItem: CostItem): void {
      costItem.costType = this;
      costItem.costTypeId = this.id;
      costItem.estimate = this.estimate;
      costItem.estimateId = this.estimate.id;
      costItem.costCategory = this.costCategory;
    }

    get hasRate(): boolean {
        return FlagField.testFlag(this.conversionFlags, CostTypeFlags.HasRate);
    }

    get hasHours(): boolean {
        return this.isLaborCostType || this.isEquipmentCostType || this.isSubcontractorCostType;
    }

    get quantityIsNotTotalizable(): boolean {
        return FlagField.testFlag(this.conversionFlags, CostTypeFlags.QuantityIsNotTotalizable);
    }

    public costCategory: string;

    // transitional, to silently repair old data
    public static iconNameToCostCategory(iconName: string): string {
        if (iconName === CostTypeVM.iconNames.Labor)
            return CostCategory.Labor;

        if (iconName === CostTypeVM.iconNames.Equipment)
            return CostCategory.Equipment;

        if (iconName === CostTypeVM.iconNames.Material)
            return CostCategory.Material;

        if (iconName === CostTypeVM.iconNames.Subcontractor)
            return CostCategory.Subcontractor;

        if (iconName === CostTypeVM.iconNames.Other)
            return CostCategory.Other;

        return CostCategory.None;
    }

    get isLaborCostType(): boolean {
        return this.costCategory === CostCategory.Labor;
    }

    get isEquipmentCostType(): boolean {
        return this.costCategory === CostCategory.Equipment;
    }

    get isMaterialCostType(): boolean {
        return this.costCategory === CostCategory.Material;
    }

    get isSubcontractorCostType(): boolean {
        return this.costCategory === CostCategory.Subcontractor;
     }

    get isOtherCostType(): boolean {
        return this.costCategory === CostCategory.Other;
    }

    static hasHours(costType: CostType) {
      return costType.costCategory === CostCategory.Labor || costType.costCategory === CostCategory.Equipment || costType.costCategory === CostCategory.Subcontractor; 
    }

    // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
    //     let name = "(new Cost Type item)";// TODO: nomenclature
    //     return { fieldName: CostType.nameof("name"), value: name };
    // }

    // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
    // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
    // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
    // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
    // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.
    // public idChanged(idOriginal: string, idNew: string) {
    //     // if (idNew != idOriginal) {
    //     //     if (this.estimate) {
    //     //         this.estimate.costTypes.forEach(ct => {
    //     //             ct.costItems.forEach(ci => {
    //     //                 if (ci.costTypeId == idOriginal)
    //     //                     ci.costTypeId = idNew;
    //     //             });
    //     //         });

    //     //         this.estimate.costTypes.removeById(idOriginal);
    //     //         this.id = idNew;
    //     //         this.estimate.costTypes.add(this);
    //     //     }
    //     // }
    // }

    // This can be called before a record field is changed by the user to make sure that the change does not cause a
    // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
    // public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
    //     let collision = false;
    //     if (!this.estimate)
    //         return false;

    //     let allCostTypes = this.estimate.costTypes.getAll();

    //     if (fieldName != CostType.nameof("code"))
    //         return false;

    //     let code = value;

    //     if (code == "")
    //         return false;

    //     collision = allCostTypes.any(costType => { return costType.id !== this.id && costType.code == code; });

    //     return collision;
    // }

    //connectCostItemsToEstimateItem(estimateItem: EstimateItem) {
    //    if (!estimateItem.costItems)
    //        estimateItem.costItems = {};

    //    for (let costItemProp in this._costItems) {
    //        let costItem = this._costItems[costItemProp] as CostItem;

    //        if (costItem.costType == null)
    //            continue;

    //        if (costItem.itemId === estimateItem.id) {
    //            costItem.estimateItem = estimateItem;
    //            estimateItem.costItems[costItem.costType.code] = costItem;
    //        }
    //    }
    //}

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
      const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
          
      return trackableChangeUpdate;
    }

    // get hasHours(): boolean {
    //     return (this.costTypeFlags & CostTypeFlags.HasProdAndHours) != 0;
    // }

    //get hasProductivities(): boolean {
    //    return (this.costTypeFlags & CostTypeFlags.HasProdAndHours) != 0;
    //}

    // get hasRates(): boolean {
    //     return (this.costTypeFlags & CostTypeFlags.HasRate) != 0;
    // }

    // get hasMaterialQuantity(): boolean {
    //     return (this.costTypeFlags & CostTypeFlags.HasMaterialQuantity) != 0;
    // }

    // get hasTotalizableQuantity(): boolean {
    //      return (this.costTypeFlags & CostTypeFlags.QuantityIsTotalizable) != 0;
    // }
    //DVRBCB
    // get isLaborCostType(): boolean {
    //     if (this.code == "Labor")// TODO: remove, this is temp
    //         return true;

    //     return (this.costTypeFlags & CostTypeFlags.IsLaborCostType) != 0;
    // }
    // get isMaterialCostType(): boolean {
    //     if (this.code == "Material")// TODO: remove, this is temp
    //         return true;

    //     return (this.costTypeFlags & CostTypeFlags.IsMaterialCostType) != 0;
    // }
    // get isEquipmentCostType(): boolean {
    //     if (this.code == "Equipment")// TODO: remove, this is temp
    //         return true;
    //     return (this.costTypeFlags & CostTypeFlags.IsEquipmentCostType) != 0;
    // }
    // get isSubcontractorCostType(): boolean {
    //     if (this.code == "Subcontractor") // TODO: remove, this is temp
    //         return true;
    //     return (this.costTypeFlags & CostTypeFlags.IsSubcontractorCostType) != 0;
    // }
    // get isOtherCostType(): boolean {
    //     if (this.code == "Other" || this.code == "User")// TODO: remove, this is temp
    //         return true;
    //     return (this.costTypeFlags & CostTypeFlags.IsOtherCostType) != 0;
    // }

    // satisfy IFieldValueRec
    setFieldValue(fieldName: string, value: any): any {
        //return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        this[fieldName] = value;
        return value;
    }

    // satisfy IFieldValueRec
    getFieldValue(fieldName: string): any {
        //return FieldUtils.getValueFromPropertyPath(this, fieldName);
        return this[fieldName];
    }

    // // satisfy ViewRecParent
    // getFieldInfoList(typeId: string): FieldInfo[] {

    //     if (typeId == CostItem.typeId)
    //         return this.getTypeFieldInfos();

    //     return [];
    // }

    // // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    // getTypeFieldInfos(): FieldInfo[] {
    //     return EstimateFieldsLoader.getCostTypeFieldInfos(this.estimate.getFieldInfoTemplatesByTypeId(TypeId.CostType));
    // }

    // // is the given field on this item in the incomplete state
    // isFieldIncomplete(fieldName: string): boolean {
    //     if (fieldName === CostType.nameof("code")) {
    //         if (this.isIncomplete) {
    //             if (!this.code)
    //                 return true;
    //         }
    //     }

    //     return false;
    // }
}

