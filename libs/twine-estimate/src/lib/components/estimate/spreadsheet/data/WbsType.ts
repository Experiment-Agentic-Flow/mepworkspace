import { EstimatingEntity } from './TwineRec'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
//import { WbsItem, WbsItemFlags} from './WbsItem'
import { WbsItemLike as WbsItem, WbsHierarchyLike as WbsHierarchy } from './WbsLike';
import { WbsTypeFlags } from './WbsTypeFlags';

import { FieldInfo, FieldValueRec } from '../field/FieldInfo'
import { EstimateFieldsLoader } from './EstimateFieldsLoader'
import { RepositoryById } from '../util/RepositoryById'
import { ViewRecParent } from '../view/ViewRec'
import { FieldPath } from '../field/FieldPath';
import { TemplateFieldInfo } from '../field/TemplateFieldInfo'
import { TypeId } from './TypeId'
import { WbsTypeClients } from '@hcworkspace/twine-persist';

// tslint:disable:member-ordering

export class WbsTypeBase extends EstimatingEntity {
    // id is now is part of base class EstimatingEntity
    //id: number; //primary key

    name: string;
    code: string;
    wbsTypeFlags: WbsTypeFlags;
    unassignedWbsItemName: string;
    wbsTypeClient: WbsTypeClients;
    isOnline: boolean;  
    parentWbsTypeId: string; // if this is a hierachical WBS
    wbsHierarchyId: string;

    get title(): string {
        return `${this.code || ''} ${this.name || ''}`.trim();
    }
}


export class WbsType extends WbsTypeBase implements FieldValueRec, ViewRecParent {
    static typeId = TypeId.WbsType;
    static typeDisplayName = "Wbs Type";  // nomenclature
    //static serverRoute = "estimating/estimatewbstypes";

    private _wbsItemFields: FieldInfo[] | undefined;
    private _unassignedWbsItem: WbsItem | undefined;
    public wbsItems: RepositoryById<WbsItem>;
    public wbsHierarchy: WbsHierarchy;

    parentWbsType: WbsType | undefined;     // if this is a hierachical WBS

    constructor(estimateOrEstimateId: string | Estimate, id: string, name: string, code: string, wbsTypeFlags?: number, parentWbsTypeOrWbsTypeId?: string | WbsType) {
        super(estimateOrEstimateId, WbsType.typeId, id);

        if (typeof parentWbsTypeOrWbsTypeId == "string")
            this.parentWbsTypeId = parentWbsTypeOrWbsTypeId as string;
        else if (parentWbsTypeOrWbsTypeId instanceof WbsType) {
            this.parentWbsType = parentWbsTypeOrWbsTypeId as WbsType;
            this.parentWbsTypeId = this.parentWbsType.id;
        }

        this.name = name || "";
        this.code = code ? code : name.toIdentifier();
        this.wbsTypeFlags = wbsTypeFlags;

        this.initialize();
    }

    private initialize() {
        this.wbsItems = new RepositoryById<WbsItem>(wi => this.addWbsItem(this, wi), undefined);

        if (this.unassignedWbsItemName == undefined)
            this.unassignedWbsItemName = "(unassigned)"; // TODO: we expect this will actually be coming from the Db or TODO: LOC
        this._wbsItemFields = undefined;
        this._unassignedWbsItem = undefined;
        //if (this.order == 0)
        //    this.order = this.id;
    }

    // static promoteJSONRec(record: object, estimate: Estimate | undefined): WbsType {
    //     let wbsType = record as WbsType;

    //     if (typeof (record["id"]) == "number")
    //         record["id"] = record["id"].toString();

    //     Object.setPrototypeOf(wbsType, WbsType.prototype);

    //     if (estimate != undefined) {
    //         wbsType.estimate = estimate;
    //         wbsType.estimateId = estimate.id;
    //     }

    //     wbsType.typeId = WbsType.typeId;
    //     //wbsType.groupType = ViewRecGroupType.None;

    //     wbsType.initialize();

    //     return wbsType;
    // }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): WbsType {
        let defaultRec = EstimatingEntity.defaultRecord() as WbsType;

        Object.setPrototypeOf(defaultRec, WbsType.prototype);

        defaultRec.id = "";
        defaultRec.estimateId = "";

        defaultRec.order = 0;

        defaultRec.name = "";
        defaultRec.code = "";
        defaultRec.wbsTypeFlags = 0;
        defaultRec.parentWbsTypeId = "";
        defaultRec.unassignedWbsItemName = "";
        defaultRec.wbsTypeClient = 0;
        defaultRec.isOnline = false;      

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(WbsType.defaultRecord());
    }

    // return a WbsType that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    // public jsonAble(): WbsType {
    //     return EstimatingEntity.cloneFromDefaultKeys(this) as WbsType;
    // }

    toDto(sparse: boolean = false): object {
        let dto: any = {};
        let defaultWbsType = WbsType.defaultRecord();
        Object.keys(defaultWbsType).forEach(key => {
            if (this[key] != undefined)
                dto[key] = this[key];
            else if (!sparse)
                dto[key] = defaultWbsType[key];
        });

        return dto;
    }

    fromDto(dto: object, sparse: boolean = false): void {
        let defaultWbsType = WbsType.defaultRecord();

        Object.keys(defaultWbsType).forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse)
                this[key] = defaultWbsType[key];
        });
    }


    public getAllChildren(typeId: string): WbsItem[] {
        return typeId == TypeId.WbsItem ? this.wbsItems.getAll() : [];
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
    // public get isIncomplete(): boolean {
    //     const noCode =  this.code === undefined || this.code === null || this.code === "";
    //     return noCode;
    // }

    get typeDisplayName(): string {
        return WbsType.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return WbsType.serverRoute;
    // }

    get isKeyType(): boolean {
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

    // get flags(): number {
    //     return this.wbsTypeFlags as number;
    // }

    // set flags(value: number) {
    //     this.wbsTypeFlags = value as WbsTypeFlags;
    // }

    private addWbsItem(wbsType: WbsType, wbsItem: WbsItem) {
        wbsItem.wbsType = wbsType;
        wbsItem.wbsTypeId = wbsType.id;
        //wbsItem.estimate = wbsType.estimate;
        wbsItem.estimateId = wbsType.estimate == undefined ? "" : wbsType.estimate.id;
    }

    // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
    //     let name = "(new WBS Type item)";// TODO: nomenclature
    //     return { fieldName: FieldPath.nameof<WbsType>("name"), value: name };
    // } 

    // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
    // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
    // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
    // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
    // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.  
    // public idChanged(idOriginal: string, idNew: string) {
    //     //let idOriginal = this.id;
    //     if (idNew != idOriginal) {
    //         // if (this.estimate) {
    //         //     let estimate = this.estimate as Estimate;
    //         //     if (idOriginal) {
    //         //         estimate.wbsTypes.forEach(wt => {
    //         //             if (wt.parentWbsTypeId == idOriginal)
    //         //                 wt.parentWbsTypeId = idNew;
    //         //             wt.wbsItems.forEach(wi => {
    //         //                 if (wi.wbsTypeId == idOriginal)
    //         //                     wi.wbsTypeId = idNew;
    //         //             });
    //         //         });


    //         //         estimate.wbsTypes.removeById(idOriginal);
    //         //     }

    //         //     this.id = idNew;
    //         //     estimate.wbsTypes.add(this);
    //         // }
    //     }
    // }

    // This can be called before a record field is changed by the user to make sure that the change does not cause a
    // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
    // public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
    //     if (!this.estimate)
    //         return false;

    //     let estimate = this.estimate as Estimate;
    //     let allWbsTypes = estimate.wbsTypes.getAll();

    //     if (fieldName != FieldPath.nameof<WbsType>("code"))
    //         return false;

    //     let code = value;

    //     if (code == "")
    //         return false;

    //     let collision = allWbsTypes.any(wbsType => { return wbsType.id !== this.id && wbsType.code == code; });

    //     return collision;
    // }

    public connectWbsItemToEstimateItem(estimateItem: EstimateItem, wbsItem: WbsItem) {
        if ( ! wbsItem.recalcOnFieldChange) {
            let breakpoint = 1;    
        }
        
        if (estimateItem.wbsItemsByCode == undefined)
            estimateItem.wbsItemsByCode = {};

        const code = this.code;
        estimateItem.wbsItemsByCode[code] = wbsItem;
    }

    get unassignedWbsItem(): WbsItem | undefined {
        // cache this the first time it is requested
        if (!this._unassignedWbsItem) {
            //let wbsItems = this.wbsItems.getAll();
            this._unassignedWbsItem = this.wbsItems.firstOrDefault(wbsItem => wbsItem.isUnassignedWbsItem);

            // if (!this._unassignedWbsItem) {
            //     let unassignedWbsItem = this.createUnassignedWbsItem();

            //     if (this.parentWbsType && unassignedWbsItem) {
            //         unassignedWbsItem.parentWbsItem = this.parentWbsType.unassignedWbsItem;
            //     }

            //     this._unassignedWbsItem = unassignedWbsItem;
            // }
        }

        return this._unassignedWbsItem;
    }

    get wbsItemsHaveCodes(): boolean {
        return (this.wbsTypeFlags & WbsTypeFlags.NoCodeField) == 0;
    }

    set wbsItemsHaveCodes(value: boolean) {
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
        //if (this.groupType == ViewRecGroupType.GrandTotal) {
        //    return undefined;
        //}

        let value = FieldPath.getValueFromPropertyPath(this, fieldName);
        return value;
    }

    // // satisfy ViewRecParent
    // public getFieldInfoList(typeId: string): FieldInfo[] {

    //     if (typeId == TypeId.WbsItem)
    //         return this.wbsItemFieldInfos;

    //     return [];
    // }

    // get wbsItemFieldInfos(): FieldInfo[] {
    //     if (!this._wbsItemFields) {
    //         let getter: ((code: string) => object) | undefined;
    //         let templates: TemplateFieldInfo[] | undefined;

    //         if (this.estimate != undefined) {
    //             let estimate = this.estimate as Estimate;
    //             getter = (code: string) => { return estimate.getWbsTypeByCode(code) as object; };
    //             templates = estimate.estimateFieldInfoTemplates.get(TypeId.WbsItem);
    //         }

    //         this._wbsItemFields = EstimateFieldsLoader.getWbsItemFieldInfos(templates, getter, this.code);
    //     }

    //     return this._wbsItemFields;
    // }


    // set wbsItemFieldInfos(value: FieldInfo[]) {
    //     this._wbsItemFields = undefined;
    // }

    public recalcOnFieldChange(fieldNameChanged: string): object {
        // nothing to do
        return {};
    }

    // // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    // public getTypeFieldInfos(): FieldInfo[] {
    //     let templates: TemplateFieldInfo[] | undefined;
    //     if (this.estimate) {
    //         let estimate = this.estimate as Estimate;
    //         templates = estimate.getFieldInfoTemplatesByTypeId(TypeId.WbsType);
    //     }

    //     return EstimateFieldsLoader.getWbsTypeFieldInfos(templates);
    // }

    // // is the given field on this item in the incomplete state
    // public isFieldNameIncomplete(fieldName: string): boolean {
    //     if (fieldName === FieldPath.nameof<WbsType>("code")) {
    //         if (this.isIncomplete) {
    //             if (!this.code)
    //                 return true;
    //         }
    //     }

    //     return false;
    // }
}
