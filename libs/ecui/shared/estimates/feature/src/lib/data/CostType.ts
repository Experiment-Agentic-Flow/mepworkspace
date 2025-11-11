import { EstimatingEntity } from './TwineRec'
import { Estimate } from './Estimate'
import { CostItem } from './CostItem'
import { ViewRecParent } from '@hcworkspace/ecui/ui-common'
import { FieldValueRec, FlagField, TrackableChangeUpdate } from "@hcworkspace/ecui/utils-common";
import { RepositoryById } from  "@hcworkspace/ecui/utils-common";
import { TypeId } from './TypeId'
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostTypeFlags, CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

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

    // this is the list of all costItems in the estimate, excluding those that are part of assembly headers or totalling group rows.
    // So any value in these cost items is contributing to the total for the estimate.
    public costItems: RepositoryById<CostItem>;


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

    static decomposeCostKey(key: string): string[] {
      return key.split("@");
    }
        
    public getAllChildren(typeId: string): CostItem[] {
        return this.costItems.getAll();
    }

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

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
      const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
          
      return trackableChangeUpdate;
    }

    setFieldValue(fieldName: string, value: any): any {
        this[fieldName] = value;
        return value;
    }

    getFieldValue(fieldName: string): any {
        return this[fieldName];
    }
}

