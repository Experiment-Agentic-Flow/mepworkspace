import { EstimatingEntity, EstType } from './EstRec'
import { Estimate } from './Estimate'
import { CostItem } from './CostItem'
import { FieldValueRec, ViewRecGroupType, ViewRecParent } from '../view/ViewUtils'
import { FieldsLoader, FieldInfo } from './FieldInfo'
import { RepositoryById } from './RepositoryById'

// This is just an idea of how to direct recalc and generate field display names
// NOTE: IsDefaultCost is for when we are pushing grand total changes into the costItem totals and we need a default place
export enum CostTypeFlags {
    None = 0x00000000,
    IsDefaultCostType = 1 << 0, 
    HasRate = 1 << 1,
    HasProdAndHours = 1 << 2,
    HasMaterialQuantity = 1 << 3,
    TotalizableQuantity = 1 << 4,
    IsLaborCostType = 1 << 8, 
    IsEquipmentCostType = 1 << 16, 
    IsMaterialCostType = 1 << 32, 
    IsSubcontractorCostType = 1 << 64, 
    IsOtherCostType = 1 << 128, 

}

export class CostTypeBase extends EstimatingEntity {
    public name: string;
    public code: string;
    public costTypeFlags: CostTypeFlags; // TODO not sure about this

    public displayNameConversion: string;
    public displayNameConversionAdjusted: string;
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
}

export class CostType extends CostTypeBase implements FieldValueRec, EstType, ViewRecParent {
    static typeId: string = "51667EA1-3F61-45CC-8797-FC83DA7092CB";
    static nameof = (name: keyof CostType) => name; // safe way of referencing field names as strings - Intellisense and compiler will complain if name not valid
    static typeDisplayName = "Cost Type"; // TODO: nomenclature
    static serverRoute = "estimating/estimatecosttypes";

    public costItems: RepositoryById<CostItem>;
    public iconName: string;
    public estimate: Estimate;

    constructor(estimateOrEstimateId: number | Estimate, id: number, name: string, code: string, costTypeFlags: CostTypeFlags) {
        super(estimateOrEstimateId, CostType.typeId, id);

        this.name = name;
        this.code = code ? code : Estimate.identifierFromName(name);
        this.costTypeFlags = costTypeFlags;

        this.initialize();
    }

    private initialize() {
        if (!this.costItems)
        this.costItems = new RepositoryById<CostItem>(ci => this.addCostItem(this, ci), ci => this.removeCostItem(ci));

        this.iconName = "common:filter" // TODO change this so it comes from DB

        // TODO remove this temp stuff at some point
        if (typeof this.flags == "undefined") {
            if (this.code == "Labor")
                this.flags = CostTypeFlags.HasProdAndHours | CostTypeFlags.HasRate | CostTypeFlags.TotalizableQuantity;
            else if (this.code == "Equip")
                this.flags = CostTypeFlags.HasProdAndHours | CostTypeFlags.HasRate | CostTypeFlags.TotalizableQuantity;
            else if (this.code == "Mat")
                this.flags = CostTypeFlags.HasMaterialQuantity;
            else if (this.code == "Subcon")
                this.flags = CostTypeFlags.HasProdAndHours;
        }

        if (this.order == 0)
            this.order = this.id;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): CostType {
        let costType = record as CostType;

        Object.setPrototypeOf(costType, CostType.prototype);

        if (estimate != undefined) {
            costType.estimate = estimate;
            costType.estimateId = estimate.id;
        }

        costType.typeId = CostType.typeId;
        costType.groupType = ViewRecGroupType.None;

        costType.initialize()

        return costType;
    }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): CostType {
        let defaultRec = EstimatingEntity.defaultRecord() as CostType;

        Object.setPrototypeOf(defaultRec, CostType.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;

        defaultRec.name = "";
        defaultRec.code = "";
        defaultRec.costTypeFlags = 0;

        defaultRec.order = 0;

        defaultRec.displayNameConversion = "";
        defaultRec.displayNameConversionAdjusted = "";
        defaultRec.displayNameQuantity = "";
        defaultRec.displayNameQuantityAdjustment = "";
        defaultRec.displayNameQuantityAdjustmentMethod = "";
        defaultRec.displayNameQuantityAdjusted = "";
        defaultRec.displayNameUnit = "";
        defaultRec.displayNameRate = "";
        defaultRec.displayNameCostAdjustment = "";
        defaultRec.displayNameCostAdjustmentMethod = "";
        defaultRec.displayNameRateAdjusted = "";
        defaultRec.displayNameUnitCost = "";
        defaultRec.displayNameUnitCostAdjusted = "";
        defaultRec.displayNameTotal = "";
        defaultRec.displayNameTotalAdjusted = "";

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(CostType.defaultRecord());
    }

    // return a CostType that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    jsonAble(): CostType {
        return EstimatingEntity.cloneFromDefaultKeys(this) as CostType;
    }

    /*
    static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
        const costType = new CostType(estimate, estimate.getNextNewRecordId(), "(new cost type)", "", 0);  // TODO: nomenclature
        estimate.setCostType(costType);
        return costType;
    }
    */

    public getAllChildren(typeId: string): CostItem[] {
        return this.costItems.getAll();
    }

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    public get isIncomplete(): boolean {
        const noCode = this.code === undefined || this.code === null || this.code === "";

        return noCode;
    }

    get flags(): number {
        return this.costTypeFlags as number;
    }

    set flags(value: number) {
        this.costTypeFlags = value as CostTypeFlags;
    }

    get typeDisplayName(): string {
        return CostType.typeDisplayName;
    }

    get serverRoute(): string {
        return CostType.serverRoute;
    }

    get isDefaultType(): boolean {
        return (this.costTypeFlags & CostTypeFlags.IsDefaultCostType) != 0;
    }

    set isDefaultType(value: boolean) {
        if (value)
            this.costTypeFlags |= CostTypeFlags.IsDefaultCostType;
        else
            this.costTypeFlags &= ~CostTypeFlags.IsDefaultCostType;
    }

    private addCostItem(costType: CostType, costItem: CostItem): void {
        costItem.costType = costType;
        costItem.costTypeId = costType.id;
        costItem.estimate = costType.estimate;
        costItem.estimateId = costType.estimate.id;
    }

    public removeCostItem(costItem: CostItem): void {
    }


    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        let name = "(new Cost Type item)";// TODO: nomenclature
        return { fieldName: CostType.nameof("name"), value: name };
    } 

    public idChanged(idOriginal: number, idNew: number) {
        if (idNew != idOriginal) {
            if (this.estimate) {
                this.estimate.costTypes.forEach(ct => {
                    ct.costItems.forEach(ci => {
                        if (ci.costTypeId == idOriginal)
                            ci.costTypeId = idNew;
                    });
                });

                this.estimate.costTypes.removeById(idOriginal);
                this.id = idNew;
                this.estimate.costTypes.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any) {
        if (!this.estimate)
            return false;

        let allCostTypes = this.estimate.costTypes.getAll();

        const nameof = <T>(name: keyof T) => name;
        if (fieldName != CostType.nameof("code"))
            return false;

        let code = value;

        if (code == "")
            return false;

        let collision = allCostTypes.any(costType => { return costType.id !== this.id && costType.code == code; });

        return collision;
    }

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

    public recalcOnFieldChange(fieldNameChanged: string): void {
        // nothing to do
    }

    get hasHours(): boolean {
        return (this.costTypeFlags & CostTypeFlags.HasProdAndHours) != 0;
    }

    //get hasProductivities(): boolean {
    //    return (this.costTypeFlags & CostTypeFlags.HasProdAndHours) != 0;
    //}

    get hasRates(): boolean {
        return (this.costTypeFlags & CostTypeFlags.HasRate) != 0;
    }

    get hasMaterialQuantity(): boolean {
        return (this.costTypeFlags & CostTypeFlags.HasMaterialQuantity) != 0;
    }

    get hasTotalizeableQuantity(): boolean {
        return (this.costTypeFlags & CostTypeFlags.TotalizableQuantity) != 0;
    }

    get isLaborCostType(): boolean {
        if (this.code == "Labor")// TODO: remove, this is temp
            return true;

        return (this.costTypeFlags & CostTypeFlags.IsLaborCostType) != 0;
    }
    get isMaterialCostType(): boolean {
        if (this.code == "Material")// TODO: remove, this is temp
            return true;

        return (this.costTypeFlags & CostTypeFlags.IsMaterialCostType) != 0;
    }
    get isEquipmentCostType(): boolean {
        if (this.code == "Equipment")// TODO: remove, this is temp
            return true;
        return (this.costTypeFlags & CostTypeFlags.IsEquipmentCostType) != 0;
    }
    get isSubcontractorCostType(): boolean {
        if (this.code == "Subcontractor") // TODO: remove, this is temp
            return true;
        return (this.costTypeFlags & CostTypeFlags.IsSubcontractorCostType) != 0;
    }
    get isOtherCostType(): boolean {
        if (this.code == "Other")// TODO: remove, this is temp
            return true;
        return (this.costTypeFlags & CostTypeFlags.IsOtherCostType) != 0;
    }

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

    // satisfy ViewRecParent
    getFieldInfoList(typeId: string): FieldInfo[] {

        if (typeId == CostItem.typeId)
            return this.getTypeFieldInfos();

        return [];
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getCostTypeFieldInfos(this.estimate);
    }

    // is the given field on this item in the incomplete state
    isFieldIncomplete(fieldName: string): boolean {
        if (fieldName === CostType.nameof("code")) {
            if (this.isIncomplete) {
                if (!this.code)
                    return true;
            }
        }

        return false;
    }
}

