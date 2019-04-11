import { EstimatingEntity, EstType } from './EstRec'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { WbsItem, WbsItemFlags} from './WbsItem'
import { FieldUtils, FieldInfo, FieldsLoader } from './FieldInfo'
import { ViewRecGroupType, FieldValueRec, ViewRecParent } from '../view/ViewUtils'
import { RepositoryById } from "./RepositoryById";

// This is just an idea of how to direct certain things
export enum WbsTypeFlags {
    None = 0x00000000,
    IsDefaultWbsType = 1 << 0,
    NoCodeField = 1 << 1,
    CodeKey = 1 << 2,
    NameKey = 1 << 3,
    IsJobCostCategoryType = 1 << 4,
    IsHierarchyHeadPlaceholder = 1 << 8,
}

export class WbsTypeBase extends EstimatingEntity {
    // id is now is part of base class EstimatingEntity
    //id: number; //primary key

    name: string;
    code: string;
    wbsTypeFlags: WbsTypeFlags;
    unassignedItemName: string;

    parentWbsTypeId: number; // if this is a hierachical WBS
}


export class WbsType extends WbsTypeBase implements EstType, FieldValueRec, ViewRecParent{
    static typeId: string = "64145EAA-E1B7-42BA-B2C2-50FCFE0DCE02";
    static typeDisplayName = "Wbs Type";  // nomenclature
    static serverRoute = "estimating/estimatewbstypes";

    private _wbsItemFields: FieldInfo[] | undefined;
    private _unassignedWbsItem: WbsItem | undefined;
    public wbsItems: RepositoryById<WbsItem>;

    parentWbsType: WbsType | undefined;     // if this is a hierachical WBS

    constructor(estimateOrEstimateId: number | Estimate, id: number, name: string, code: string, wbsTypeFlags: number, parentWbsTypeOrWbsTypeId?: number | WbsType) {
        super(estimateOrEstimateId, WbsType.typeId, id);

        if (typeof parentWbsTypeOrWbsTypeId == "number")
            this.parentWbsTypeId = parentWbsTypeOrWbsTypeId as number;
        else if (parentWbsTypeOrWbsTypeId instanceof WbsType) {
            this.parentWbsType = parentWbsTypeOrWbsTypeId as WbsType;
            this.parentWbsTypeId = this.parentWbsType.id;
        }

        this.name = name;
        this.code = code ? code : Estimate.identifierFromName(name);
        this.wbsTypeFlags = wbsTypeFlags;

        this.initialize();
    }

    private initialize() {
        this.wbsItems = new RepositoryById<WbsItem>(wi => this.addWbsItem(this, wi), undefined);

        if (this.unassignedItemName == undefined)
           this.unassignedItemName = "(unassigned)"; // TODO: we expect this will actually be coming from the Db or TODO: LOC
        this._wbsItemFields = undefined;
        this._unassignedWbsItem = undefined;
        if (this.order == 0)
            this.order = this.id;
    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): WbsType {
        let wbsType = record as WbsType;

        Object.setPrototypeOf(wbsType, WbsType.prototype);

        if (estimate != undefined) {
            wbsType.estimate = estimate;
            wbsType.estimateId = estimate.id;
        }

        wbsType.typeId = WbsType.typeId;
        wbsType.groupType = ViewRecGroupType.None;

        wbsType.initialize();

        return wbsType;
    }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): WbsType {
        let defaultRec = EstimatingEntity.defaultRecord() as WbsType;

        Object.setPrototypeOf(defaultRec, WbsType.prototype);

        defaultRec.id = 0;
        defaultRec.estimateId = 0;

        defaultRec.order = 0;

        defaultRec.name = "";
        defaultRec.code = "";
        defaultRec.wbsTypeFlags = 0;
        defaultRec.parentWbsTypeId = 0;
        defaultRec.unassignedItemName = "";

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(WbsType.defaultRecord());
    }

    // return a WbsType that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    public jsonAble(): WbsType {
        return EstimatingEntity.cloneFromDefaultKeys(this) as WbsType;
    }

    public getAllChildren(typeId: string): WbsItem[] {
        return this.wbsItems.getAll();
    }

/*
    static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
        const wbsType = new WbsType(estimate, estimate.getNextNewRecordId(), "(new wbs type)", "", 0);  // TODO: nomenclature
        estimate.setWbsType(wbsType);
        return wbsType;
    }
*/

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    public get isIncomplete(): boolean {
        const noCode =  this.code === undefined || this.code === null || this.code === "";
        return noCode;
    }

    get typeDisplayName(): string {
        return WbsType.typeDisplayName;
    }

    get serverRoute(): string {
        return WbsType.serverRoute;
    }

    get isKeyType(): boolean  {
        return (this.wbsTypeFlags & WbsTypeFlags.IsDefaultWbsType) != 0;
    }

    set isKeyType(value: boolean) {
        if (value)
            this.wbsTypeFlags |= WbsTypeFlags.IsDefaultWbsType;
        else
            this.wbsTypeFlags &= ~WbsTypeFlags.IsDefaultWbsType;
    }

    get isJobCostCategoryType(): boolean {
        return (this.wbsTypeFlags & WbsTypeFlags.IsJobCostCategoryType) != 0;
    }

    get isHierarchyHeadPlaceholderType(): boolean {
        return (this.wbsTypeFlags & WbsTypeFlags.IsHierarchyHeadPlaceholder) != 0;
    }

    get flags(): number {
        return this.wbsTypeFlags as number;
    }

    set flags(value: number) {
        this.wbsTypeFlags = value as WbsTypeFlags;
    }

    private addWbsItem(wbsType: WbsType, wbsItem: WbsItem) {
        wbsItem.wbsType = wbsType;
        wbsItem.wbsTypeId = wbsType.id;
        wbsItem.estimate = wbsType.estimate;
        wbsItem.estimateId = wbsType.estimate == undefined ? 0 : wbsType.estimate.id;
    }

    public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
        const nameof = <T>(name: keyof T) => name;

        let name = "(new WBS Type item)";// TODO: nomenclature
        return { fieldName: nameof<WbsType>("name"), value: name };
    } 

    public idChanged(idOriginal: number,idNew: number) {
        //let idOriginal = this.id;
        if (idNew != idOriginal) {
            if (this.estimate) {
                if (idOriginal) {
                    this.estimate.wbsTypes.forEach(wt => {
                        if (wt.parentWbsTypeId == idOriginal)
                            wt.parentWbsTypeId = idNew;
                        wt.wbsItems.forEach(wi => {
                            if (wi.wbsTypeId == idOriginal)
                                wi.wbsTypeId = idNew;
                        });
                    });


                    this.estimate.wbsTypes.removeById(idOriginal);
                }

                this.id = idNew;
                this.estimate.wbsTypes.add(this);
            }
        }
    }

    public uniqueCollisionOnFieldChange(fieldName: string, value: any) {
        if (!this.estimate)
            return false;

        let allWbsTypes = this.estimate.wbsTypes.getAll();

        const nameof = <T>(name: keyof T) => name;
        if (fieldName != nameof<WbsType>("code"))
            return false;

        let code = value;

        if (code == "")
            return false;

        let collision = allWbsTypes.any(wbsType => { return wbsType.id !== this.id && wbsType.code == code; });

        return collision;
    }

    public connectWbsItemToEstimateItem(estimateItem: EstimateItem, wbsItem: WbsItem) {
        if (estimateItem.wbsItemsByCode == undefined)
            estimateItem.wbsItemsByCode = {};

        const code = this.code;
        estimateItem.wbsItemsByCode[code] = wbsItem;
    }

    public createUnassignedWbsItem(): WbsItem | undefined {
        let unassignedWbsItem: WbsItem | undefined = undefined;
        if (this.estimate) {
            unassignedWbsItem = new WbsItem(this.estimate, this.estimate.getNextNewRecordId());
            unassignedWbsItem.wbsType = this;
            unassignedWbsItem.wbsTypeId = this.id;
            unassignedWbsItem.wbsItemFlags |= WbsItemFlags.IsUnassignedWbs;
            unassignedWbsItem.name = this.unassignedItemName;
            unassignedWbsItem.code = "";

            if (this.parentWbsType) {
                unassignedWbsItem.parentWbsItem = this.parentWbsType.unassignedWbsItem;
            }

            unassignedWbsItem;
        }

        return unassignedWbsItem;
    }

    get unassignedWbsItem(): WbsItem | undefined {
        // cache this the first time it is requested
        if (!this._unassignedWbsItem) {
            //let wbsItems = this.wbsItems.getAll();
            this._unassignedWbsItem = this.wbsItems.firstOrDefault(wbsItem => wbsItem.isUnassignedWbsItem);

            if (!this._unassignedWbsItem) {
                let unassignedWbsItem = this.createUnassignedWbsItem();

                if (this.parentWbsType && unassignedWbsItem) {
                    unassignedWbsItem.parentWbsItem = this.parentWbsType.unassignedWbsItem;
                }

                this._unassignedWbsItem = unassignedWbsItem;
            }
        }

        return this._unassignedWbsItem;
    }

    get wbsItemsHaveCodes(): boolean {
        return (this.wbsTypeFlags & WbsTypeFlags.NoCodeField) == 0;
    }

    set wbsItemsHaveCodes(value: boolean)  {
        let noCode = !value;
        if (noCode)
            this.wbsTypeFlags |= WbsTypeFlags.NoCodeField;
        else
            this.wbsTypeFlags &= ~WbsTypeFlags.NoCodeField;
    }

    get codeIsKey(): boolean {
        return (this.wbsTypeFlags & WbsTypeFlags.CodeKey) != 0;
    }

    set codeIsKey(value: boolean) {
        if (value)
            this.wbsTypeFlags |= WbsTypeFlags.CodeKey;
        else
            this.wbsTypeFlags &= ~WbsTypeFlags.CodeKey;
    }

    get nameIsKey(): boolean {
        return (this.wbsTypeFlags & WbsTypeFlags.NameKey) != 0;
    }

    set nameIsKey(value: boolean) {
        if (value)
            this.wbsTypeFlags |= WbsTypeFlags.NameKey;
        else
            this.wbsTypeFlags &= ~WbsTypeFlags.NameKey;
    }

    public getFieldValue(fieldName: string): any {
        if (this.groupType == ViewRecGroupType.GrandTotal) {
            return undefined;
        }

        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);
        return value;
    }

    // satisfy ViewRecParent
    public getFieldInfoList(typeId: string): FieldInfo[] {

        if (typeId == WbsItem.typeId)
            return this.wbsItemFieldInfos;

        return [];
    }

    get wbsItemFieldInfos(): FieldInfo[] {
        if (!this._wbsItemFields)
            this._wbsItemFields = FieldsLoader.getWbsItemFieldInfos(this.estimate, this.code);

        return this._wbsItemFields;
    }


    set wbsItemFieldInfos(value: FieldInfo[]) {
        this._wbsItemFields = undefined;
    }

    public recalcOnFieldChange(fieldNameChanged: string): void {
        // nothing to do
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    public getTypeFieldInfos(): FieldInfo[] {
        return FieldsLoader.getWbsTypeFieldInfos(this.estimate);
    }

    // is the given field on this item in the incomplete state
    public isFieldNameIncomplete(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;
        if (fieldName === nameof<WbsType>("code")) {
            if (this.isIncomplete) {
                if (!this.code)
                    return true;
            }
        }

        return false;
    }
}
