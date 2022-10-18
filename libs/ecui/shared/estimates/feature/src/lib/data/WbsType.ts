import { WbsType } from "./wbs-hierarchy-type-item";
export { WbsType };

// Moved this code to wbs-hiearchy-type-item.ts
// This was done to eliminate the need for WbsTypeLike, which was needed to avoid circular references. 
// Having the three related clases in one file eliminates circular reference, and the "XyxLike" interefaces were annoying to use

// import { EstimatingEntity } from './TwineRec'
// import { Estimate } from './Estimate'
// import { EstimateItem } from './EstimateItem'
// import { WbsItemLike as WbsItem, WbsHierarchyLike as WbsHierarchy } from './WbsLike';
// import { WbsTypeFlags } from './WbsTypeFlags';

// import { FieldValueRec, FlagField } from "@hcworkspace/ecui/utils-common";
// import { RepositoryById } from "@hcworkspace/ecui/utils-common";
// import { TrackableChangeUpdate, ViewRecParent } from '@hcworkspace/ecui/ui-common'
// import { TypeId } from './TypeId'
// import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
// import { FieldPath } from "@hcworkspace/ecui/utils-common";
// // tslint:disable:member-ordering

// export class WbsTypeBase extends EstimatingEntity {
//     // id is now is part of base class EstimatingEntity
//     //id: number; //primary key

//     name: string;
//     code: string;
//     wbsTypeFlags: WbsTypeFlags;
//     unassignedWbsItemName: string;
//     wbsTypeClient: WbsTypeClients;
//     clientId: string;
//     isOnline: boolean;
//     parentWbsTypeId: string; // if this is a hierachical WBS
//     wbsHierarchyId: string;

//     get title(): string {
//         return `${this.code || ''} ${this.name || ''}`.trim();
//     }
// }

// export class WbsType extends WbsTypeBase implements FieldValueRec, ViewRecParent {
//     static typeId = TypeId.WbsType;
//     static nameof = (name: keyof WbsType) => name;
//     static typeDisplayName = "Wbs Type";  // nomenclature

//     //private _wbsItemFields: FieldInfo[] | undefined;
//     private _unassignedWbsItem: WbsItem | undefined;
//     public wbsItems: RepositoryById<WbsItem>;
//     public wbsHierarchy: WbsHierarchy;

//     parentWbsType: WbsType | undefined;     // if this is a hierachical WBS

//     constructor(estimateOrEstimateId: string | Estimate, id: string, name: string, code: string, wbsTypeFlags?: number, parentWbsTypeOrWbsTypeId?: string | WbsType) {
//         super(estimateOrEstimateId, WbsType.typeId, id);

//         if (typeof parentWbsTypeOrWbsTypeId === "string")
//             this.parentWbsTypeId = parentWbsTypeOrWbsTypeId as string;
//         else if (parentWbsTypeOrWbsTypeId instanceof WbsType) {
//             this.parentWbsType = parentWbsTypeOrWbsTypeId as WbsType;
//             this.parentWbsTypeId = this.parentWbsType.id;
//         }

//         this.name = name || "";
//         this.code = code ? code : name.toIdentifier();
//         this.wbsTypeFlags = wbsTypeFlags;

//         this.initialize();
//     }

//     get isLowestLevel(): boolean {
//       return this.wbsHierarchy?.wbsTypes.last() == this;
//     }
    
//     private initialize() {
//         this.wbsItems = new RepositoryById<WbsItem>(wi => this.addWbsItem(this, wi), undefined);

//         //if (this.unassignedWbsItemName == undefined)
//         //    this.unassignedWbsItemName = "(unassigned)"; // TODO: we expect this will actually be coming from the Db or TODO: LOC

//         // We have decided to just show a blank name for an unassigned wbs item
//         this.unassignedWbsItemName = "";

//         //this._wbsItemFields = undefined;
//         this._unassignedWbsItem = undefined;
//         //if (this.order == 0)
//         //    this.order = this.id;
//     }

//     // static promoteJSONRec(record: object, estimate: Estimate | undefined): WbsType {
//     //     let wbsType = record as WbsType;

//     //     if (typeof (record["id"]) == "number")
//     //         record["id"] = record["id"].toString();

//     //     Object.setPrototypeOf(wbsType, WbsType.prototype);

//     //     if (estimate != undefined) {
//     //         wbsType.estimate = estimate;
//     //         wbsType.estimateId = estimate.id;
//     //     }

//     //     wbsType.typeId = WbsType.typeId;
//     //     //wbsType.groupType = ViewRecGroupType.None;

//     //     wbsType.initialize();

//     //     return wbsType;
//     // }

//     private static defaultWbsType: WbsType;
//     private static defaultWbsTypeObject: object;

//     // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
//     // also a record that contains only the basic fields (be they properties or actual field)).
//     // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
//     // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
//     private static setUpWbsTypeDefaults() {
//         const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
//         const defaultRec = { ...defaultEstimatingEntity } as WbsType;      
//         const defaultObject = {};
//         Object.assign(defaultObject, EstimatingEntity.defaultObject());

//         Object.setPrototypeOf(defaultRec, WbsType.prototype);

//         defaultObject[FieldPath.nameof<WbsType>("id")] = "";
//         defaultObject[FieldPath.nameof<WbsType>("estimateId")] = "";

//         defaultObject[FieldPath.nameof<WbsType>("order")] = 0;

//         defaultObject[FieldPath.nameof<WbsType>("name")] = "";
//         defaultObject[FieldPath.nameof<WbsType>("code")] = "";
//         defaultObject[FieldPath.nameof<WbsType>("wbsTypeFlags")] = 0;
//         defaultObject[FieldPath.nameof<WbsType>("parentWbsTypeId")] = "";
//         defaultObject[FieldPath.nameof<WbsType>("unassignedWbsItemName")] = "";
//         defaultObject[FieldPath.nameof<WbsType>("wbsTypeClient")] = 0;
//         defaultObject[FieldPath.nameof<WbsType>("clientId")] = "";
//         defaultObject[FieldPath.nameof<WbsType>("isOnline")] = false;

//         Object.assign(defaultRec, defaultObject);
//         WbsType.defaultWbsType = defaultRec;
//         WbsType.defaultWbsTypeObject = defaultObject;
//     }

//     // Mainly for UT
//     static resetDefaults() {
//         WbsType.defaultWbsType = undefined;
//         WbsType.defaultWbsTypeObject = undefined;
//     }

//     static defaultRecord(): WbsType {
//         if (WbsType.defaultWbsType === undefined)
//             WbsType.setUpWbsTypeDefaults();

//         return WbsType.defaultWbsType;
//     }

//     static defaultObject(): object {
//         if (WbsType.defaultWbsTypeObject === undefined)
//             WbsType.setUpWbsTypeDefaults();

//         return WbsType.defaultWbsTypeObject;
//     }

//     static defaultObjectKeys(): string[] {
//         if (WbsType.defaultWbsTypeObject === undefined)
//             WbsType.setUpWbsTypeDefaults();

//         return Object.keys(WbsType.defaultObject());
//     }

//     defaultObjectKeys(): string[] {
//         return WbsType.defaultObjectKeys();
//     }

//     toDto(sparse: boolean = false): object {
//         const dto: any = {};
//         const defaultWbsType = WbsType.defaultRecord();
//         const defaultWbsTypeKeys = this.defaultObjectKeys();

//         defaultWbsTypeKeys.forEach(key => {
//             if (this[key] !== undefined)
//                 dto[key] = this[key];
//             else if (!sparse)
//                 dto[key] = defaultWbsType[key];
//         });

//         return dto;
//     }

//     fromDto(dto: object, sparse: boolean = false): void {
//         const defaultWbsType = WbsType.defaultRecord();
//         const defaultWbsTypeKeys = this.defaultObjectKeys();

//         defaultWbsTypeKeys.forEach(key => {
//             if (dto[key] != undefined)
//                 this[key] = dto[key];
//             else if (!sparse)
//                 this[key] = defaultWbsType[key];
//         });
//     }

//     get hierarchyLevel(): number {
//       let level = -1;
//       if (this.wbsHierarchy && this.wbsHierarchy.wbsTypes) {
//         level = this.wbsHierarchy.wbsTypes.indexOf(this);
//       }

//       return level < 0 ? 0 : level;
//     }

//     public getAllChildren(typeId: string): WbsItem[] {
//         return typeId === TypeId.WbsItem ? this.wbsItems.getAll() : [];
//     }

//     // this is just to paper over some differences between cost library WbsType and estimate WbsType
//     public get wbses(): WbsItem[] {
//         return this.wbsItems.getAll();
//     }

//     /*
//         static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
//             const wbsType = new WbsType(estimate, estimate.getNextNewRecordId(), "(new wbs type)", "", 0);  // TODO: nomenclature
//             estimate.setWbsType(wbsType);
//             return wbsType;
//         }
//     */

//     // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
//     // then this record will go in a "pending" list and will get created when it is no longer incomplete
//     // public get isIncomplete(): boolean {
//     //     const noCode =  this.code === undefined || this.code === null || this.code === "";
//     //     return noCode;
//     // }

//     get typeDisplayName(): string {
//         return WbsType.typeDisplayName;
//     }

//     // get serverRoute(): string {
//     //     return WbsType.serverRoute;
//     // }

//     get isKeyType(): boolean {
//         return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.IsDefaultWbsType);
//     }

//     set isKeyType(value: boolean) {
//         if (value)
//             this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.IsDefaultWbsType);
//         else
//             this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.IsDefaultWbsType);
//     }

//     get isJobCostCategoryType(): boolean {
//         return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.IsJobCostCategoryType);
//     }

//     get isHierarchyHeadPlaceholderType(): boolean {
//         return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.IsHierarchyHeadPlaceholder);
//     }

//     // get flags(): number {
//     //     return this.wbsTypeFlags as number;
//     // }

//     // set flags(value: number) {
//     //     this.wbsTypeFlags = value as WbsTypeFlags;
//     // }

//     private addWbsItem(wbsType: WbsType, wbsItem: WbsItem) {
//         wbsItem.wbsType = wbsType;
//         wbsItem.wbsTypeId = wbsType.id;
//         //wbsItem.estimate = wbsType.estimate;
//         wbsItem.estimateId = wbsType.estimate === undefined ? "" : wbsType.estimate.id;
//     }

//     // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
//     //     let name = "(new WBS Type item)";// TODO: nomenclature
//     //     return { fieldName: FieldPath.nameof<WbsType>("name"), value: name };
//     // }

//     // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
//     // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
//     // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
//     // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
//     // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.
//     // public idChanged(idOriginal: string, idNew: string) {
//     //     //let idOriginal = this.id;
//     //     if (idNew != idOriginal) {
//     //         // if (this.estimate) {
//     //         //     let estimate = this.estimate as Estimate;
//     //         //     if (idOriginal) {
//     //         //         estimate.wbsTypes.forEach(wt => {
//     //         //             if (wt.parentWbsTypeId == idOriginal)
//     //         //                 wt.parentWbsTypeId = idNew;
//     //         //             wt.wbsItems.forEach(wi => {
//     //         //                 if (wi.wbsTypeId == idOriginal)
//     //         //                     wi.wbsTypeId = idNew;
//     //         //             });
//     //         //         });


//     //         //         estimate.wbsTypes.removeById(idOriginal);
//     //         //     }

//     //         //     this.id = idNew;
//     //         //     estimate.wbsTypes.add(this);
//     //         // }
//     //     }
//     // }

//     // This can be called before a record field is changed by the user to make sure that the change does not cause a
//     // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
//     // public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
//     //     if (!this.estimate)
//     //         return false;

//     //     let estimate = this.estimate as Estimate;
//     //     let allWbsTypes = estimate.wbsTypes.getAll();

//     //     if (fieldName != FieldPath.nameof<WbsType>("code"))
//     //         return false;

//     //     let code = value;

//     //     if (code == "")
//     //         return false;

//     //     let collision = allWbsTypes.any(wbsType => { return wbsType.id !== this.id && wbsType.code == code; });

//     //     return collision;
//     // }

//     public connectWbsItemToEstimateItem(estimateItem: EstimateItem, wbsItem: WbsItem) {
//         if (estimateItem.wbsItemsByCode === undefined)
//             estimateItem.wbsItemsByCode = {};

//         const code = this.code;
//         estimateItem.wbsItemsByCode[code] = wbsItem;
//     }

//     get unassignedWbsItem(): WbsItem | undefined {
//         // cache this the first time it is requested
//         if (!this._unassignedWbsItem) {
//             //let wbsItems = this.wbsItems.getAll();
//             this._unassignedWbsItem = this.wbsItems.firstOrDefault(wbsItem => wbsItem.isUnassignedWbsItem);

//             // if (!this._unassignedWbsItem) {
//             //     let unassignedWbsItem = this.createUnassignedWbsItem();

//             //     if (this.parentWbsType && unassignedWbsItem) {
//             //         unassignedWbsItem.parentWbsItem = this.parentWbsType.unassignedWbsItem;
//             //     }

//             //     this._unassignedWbsItem = unassignedWbsItem;
//             // }
//         }

//         return this._unassignedWbsItem;
//     }

//     get wbsItemsHaveCodes(): boolean {
//         // tslint:disable-next-line: no-bitwise
//         return  ! FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.NoCodeField);
//     }

//     set wbsItemsHaveCodes(value: boolean) {
//         const noCode = !value;
//         if (noCode)
//             this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.NoCodeField);
//         else
//             this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.NoCodeField);
//     }

//     get codeIsKey(): boolean {
//         return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.CodeKey);
//     }

//     set codeIsKey(value: boolean) {
//         if (value)
//             this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.CodeKey);
//         else
//             this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.CodeKey);
//     }

//     get nameIsKey(): boolean {
//         return FlagField.testFlag(this.wbsTypeFlags, WbsTypeFlags.NameKey);
//     }

//     set nameIsKey(value: boolean) {
//         if (value)
//             this.wbsTypeFlags = FlagField.setFlag(this.wbsTypeFlags, WbsTypeFlags.NameKey);
//         else
//             this.wbsTypeFlags = FlagField.clearFlag(this.wbsTypeFlags, WbsTypeFlags.NameKey);
//     }

//     public getFieldValue(fieldName: string): any {
//         //if (this.groupType == ViewRecGroupType.GrandTotal) {
//         //    return undefined;
//         //}

//         const value = FieldPath.getValueFromPropertyPath(this, fieldName);
//         return value;
//     }

//     // // satisfy ViewRecParent
//     // public getFieldInfoList(typeId: string): FieldInfo[] {

//     //     if (typeId == TypeId.WbsItem)
//     //         return this.wbsItemFieldInfos;

//     //     return [];
//     // }

//     // get wbsItemFieldInfos(): FieldInfo[] {
//     //     if (!this._wbsItemFields) {
//     //         let getter: ((code: string) => object) | undefined;
//     //         let templates: TemplateFieldInfo[] | undefined;

//     //         if (this.estimate != undefined) {
//     //             let estimate = this.estimate as Estimate;
//     //             getter = (code: string) => { return estimate.getWbsTypeByCode(code) as object; };
//     //             templates = estimate.estimateFieldInfoTemplates.get(TypeId.WbsItem);
//     //         }

//     //         this._wbsItemFields = EstimateFieldsLoader.getWbsItemFieldInfos(templates, getter, this.code);
//     //     }

//     //     return this._wbsItemFields;
//     // }


//     // set wbsItemFieldInfos(value: FieldInfo[]) {
//     //     this._wbsItemFields = undefined;
//     // }

//     public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
//       const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
          
//       return trackableChangeUpdate;
//     }

//     // // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
//     // public getTypeFieldInfos(): FieldInfo[] {
//     //     let templates: TemplateFieldInfo[] | undefined;
//     //     if (this.estimate) {
//     //         let estimate = this.estimate as Estimate;
//     //         templates = estimate.getFieldInfoTemplatesByTypeId(TypeId.WbsType);
//     //     }

//     //     return EstimateFieldsLoader.getWbsTypeFieldInfos(templates);
//     // }

//     // // is the given field on this item in the incomplete state
//     // public isFieldNameIncomplete(fieldName: string): boolean {
//     //     if (fieldName === FieldPath.nameof<WbsType>("code")) {
//     //         if (this.isIncomplete) {
//     //             if (!this.code)
//     //                 return true;
//     //         }
//     //     }

//     //     return false;
//     // }
// }
