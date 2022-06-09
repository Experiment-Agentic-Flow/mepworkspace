import { WbsItem, WbsItemCostTypeTotal, WbsItemGroupRow } from "./wbs-hierarchy-type-item";
export { WbsItem, WbsItemCostTypeTotal, WbsItemGroupRow };

// import { EstimatingEntity } from './TwineRec'
// import { Estimate } from './Estimate'
// import { WbsTypeLike as WbsType } from './WbsLike';
// import { WbsItemLike} from './WbsLike';
// import { WbsItemFlags } from './WbsItemFlags';
// import { TypeId } from './TypeId'
// import { Undefined, FieldPath, FlagField, ChangeMethod, TrackableChangeUpdate, FieldInfo, DisplayCategory } from "@twineworkspace/utils-common";
// import { environment } from "apps/twineui/src/environments/environment";
// import { WbsEstimateIntersectDto } from "libs/twineui/work-breakdown-structures/data-access/src/lib/models/dto/wbs-estimate-intersect";
// // tslint:disable:member-ordering

// export class WbsItemBase extends EstimatingEntity {
//     workBreakDownTypeId: string;

//     parentWorkBreakDownId: string; // if this is a hierachical WBS

//     code: string;
//     name: string;
//     wbsFlags: WbsItemFlags;
//     quantity: number;
//     unit: string;
//     unitCost: number;
//     total: number;
    
//     // alternate stuff does not go here, these are runtime and do not get updated to the service.  These are down in class WbsItem below
//     //isAlternateActive: boolean;
//     //isAlternateChildrenExclusive: boolean; // radio button children

//     get title(): string {
//         return `${this.code || ''} ${this.name || ''}`.trim();
//     }
// }

// export class WbsItem extends WbsItemBase implements WbsItemLike {
//     static typeId = TypeId.WbsItem;
//     static nameof = (name: keyof WbsItem) => name;
//     static typeDisplayName = "Wbs Item"; // nomenclature
//     //static serverRoute = "estimating/estimatewbses";
//     // Must match that of EstimateWbs
//     static maxNameLength = 200;

//     // connect these as soon as viable
//     private _wbsType: WbsType | undefined;
//     private _parentWbsItem: WbsItem | undefined;  // if this is a hierachical WBS
//     public costTypeTotals: object; // used by JobCostCategory

//     isAlternateActive: boolean = true; // better default case
//     isAlternateChildrenExclusive: boolean = false; // radio button children

//     constructor(estimateOrEstimateId: string | Estimate, id: string, name?: string, wbsTypeOrWbsTypeId?: WbsType | string, parentWbsItemId?: string) {
//         super(estimateOrEstimateId, WbsItem.typeId, id);

//         this.name = name ? name :"";
//         if (typeof parentWbsItemId === "string")
//             this.parentWbsItemId = parentWbsItemId as string;

//         if (typeof wbsTypeOrWbsTypeId === "string") {
//             this.wbsTypeId = wbsTypeOrWbsTypeId as string;

//         //} else if (wbsTypeOrWbsTypeId instanceof Object) {
//         } else if (typeof wbsTypeOrWbsTypeId === "object") {
//             this.wbsType = wbsTypeOrWbsTypeId;
//             this.wbsTypeId = this.wbsType.id;

//             if (this.wbsType.wbsItemsHaveCodes)
//                 this.code = "";

//             this.wbsType.wbsItems.add(this);
//         }
//     }

//     get alternateActiveIcon(): string {
//         if ( ! this.isAlternateActive)
//             return "";

//         if (this.parentWbsItem?.isAlternateChildrenExclusive)
//             return "radio";
            
//         return "check";
//     }

//     private _level: number;
//     get level(): number {
//       // tslint:disable-next-line: triple-equals
//       if (this._level == undefined) {
//           this._level = this.wbsType.wbsHierarchy.wbsTypes.indexOf(this.wbsType);
//       }
//       return this._level;
//     }

//     // this is one of the fields that are still name-misalligned with the server
//     get parentWbsItemId(): string {
//         return this.parentWorkBreakDownId;
//     }

//     set parentWbsItemId(value: string) {
//         this.parentWorkBreakDownId = value;
//     }

//     get wbsTypeId(): string {
//         return this.workBreakDownTypeId;
//     }

//     set wbsTypeId(value: string) {
//         this.workBreakDownTypeId = value;
//     }

//     getChildItems(): WbsItem[] {
//       const childLevel = this.level + 1;
     
//       if (childLevel >= this.wbsType.wbsHierarchy.wbsTypes.length)
//           return [];

//       const childWbsType = this.wbsType.wbsHierarchy.wbsTypes[childLevel];
//       const children = childWbsType.wbsItems.getAll().filter(wbsItem => wbsItem.parentWbsItemId === this.id);     
//       return children as WbsItem[];
//   }

//     // this is one of the fields that are still name-misalligned with the server
//     get wbsItemFlags(): number {
//         return this.wbsFlags;
//     }

//     set wbsItemFlags(value: number) {
//         this.wbsFlags = value;
//     }

//     // static promoteJSONRec(record: object, estimate: Estimate | undefined): WbsItem {
//     //     let wbsItem = record as WbsItem;

//     //     if (typeof (record["id"]) == "number")
//     //         record["id"] = record["id"].toString();

//     //     Object.setPrototypeOf(wbsItem, WbsItem.prototype);
//     //     if (estimate != undefined) {
//     //         wbsItem.estimate = estimate;
//     //         wbsItem.estimateId = estimate.id;
//     //     }

//     //     wbsItem.typeId = WbsItem.typeId;
//     //     //wbsItem.groupType = ViewRecGroupType.None;

//     //     wbsItem.initialize();

//     //     return wbsItem;
//     // }

//     private static defaultWbsItem: WbsItem;
//     private static defaultWbsItemObject: object;

//     // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
//     // also a record that contains only the basic fields (be they properties or actual field)).
//     // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
//     // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
//     private static setUpWbsItemDefaults() {
//         const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
//         const defaultRec = { ...defaultEstimatingEntity } as WbsItem;      
//         const defaultObject = {};
//         Object.assign(defaultObject, EstimatingEntity.defaultObject());

//         Object.setPrototypeOf(defaultRec, WbsItem.prototype);

//         defaultObject[WbsItem.nameof("id")] = "";
//         defaultObject[WbsItem.nameof("estimateId")] = "";

//         defaultObject[WbsItem.nameof("parentWbsItemId")] = "";
//         defaultObject[WbsItem.nameof("wbsTypeId")] = "";

//         defaultObject[WbsItem.nameof("order")] = 0;

//         defaultObject[WbsItem.nameof("code")] = "";
//         defaultObject[WbsItem.nameof("name")] = "";
//         defaultObject[WbsItem.nameof("wbsFlags")] = 0;
//         defaultObject[WbsItem.nameof("quantity")] = 0;
//         defaultObject[WbsItem.nameof("unit")] = "";
//         defaultObject[WbsItem.nameof("unitCost")] = 0;
//         defaultObject[WbsItem.nameof("total")] = 0;

//         Object.assign(defaultRec, defaultObject);
//         WbsItem.defaultWbsItem = defaultRec;
//         WbsItem.defaultWbsItemObject = defaultObject;
//     }

//     // Mainly for UT
//     static resetDefaults() {
//         WbsItem.defaultWbsItem = undefined;
//         WbsItem.defaultWbsItemObject = undefined;
//     }

//     static defaultRecord(): WbsItem {
//         if (WbsItem.defaultWbsItem === undefined)
//             WbsItem.setUpWbsItemDefaults();

//         return WbsItem.defaultWbsItem;
//     }

//     static defaultObject(): object {
//         if (WbsItem.defaultWbsItemObject === undefined)
//             WbsItem.setUpWbsItemDefaults();

//         return WbsItem.defaultWbsItemObject;
//     }

//     static defaultObjectKeys(): string[] {
//         if (WbsItem.defaultWbsItemObject === undefined)
//             WbsItem.setUpWbsItemDefaults();

//         return Object.keys(WbsItem.defaultObject());
//     }

//     defaultObjectKeys(): string[] {
//         return WbsItem.defaultObjectKeys();
//     }

//     get orderFieldName(): string {
//         return WbsItem.nameof("order");
//     }

//     copyToWbsEstimateIntersectDto(dto: WbsEstimateIntersectDto) {
//       dto.estimateId = this.estimateId;
//       dto.wbsTypeId = this.wbsTypeId;
//       dto.wbsId = this.isUnassignedWbsItem ? "" : this.id; // special case, unassigned wbs items don't exist in services, id is a temp dummy id
//       dto.quantity = this.quantity ?? 0;
//       dto.unit = this.unit ? this.unit : "";
//       dto.isAlternateActive = this.isAlternateActive;
//       dto.isAlternateChildrenExclusive = this.isAlternateChildrenExclusive;
//     }

//     copyFromWbsEstimateIntersectDto(dto: WbsEstimateIntersectDto) {
//       this.quantity = dto.quantity;
//       this.unit = dto.unit ? dto.unit : "";
//       this.isAlternateActive = dto.isAlternateActive;
//       this.isAlternateChildrenExclusive = dto.isAlternateChildrenExclusive;
//     }    
// /*
//     static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {

//         if (parentOpt instanceof WbsType)
//             throw "Must have a WbsType";

//         const wbsType = parentOpt as WbsType;
//         const wbsItem = new WbsItem(estimate, estimate.getNextNewRecordId());
//         wbsItem.wbsType = wbsType;
//         wbsItem.wbsTypeId = wbsType.id;

//         wbsItem.name = "(new " + wbsType.name + " item)";  // TODO: nomenclature
//         if (wbsType.wbsItemsHaveCodes)
//             wbsItem.code = "";

//         wbsType.addWbsItem(wbsItem);

//         return wbsItem;
//     }
//     */

//     // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
//     // then this record will go in a "pending" list and will get created when it is no longer incomplete
//     // public get isIncomplete(): boolean {
//     //     const noCode = this.code === undefined || this.code === null || this.code === "";
//     //     const noName = this.code === undefined || this.code === null || this.code === "";

//     //     if (this.isUnassignedWbsItem)
//     //         return false;

//     //     // TODO: resolve when we make afinal determination on WBS coding
//     //     if (this.wbsType) {
//     //         if (this.wbsType.wbsItemsHaveCodes) {
//     //             return noCode;
//     //         } else {
//     //             return noName;
//     //         }
//     //     }

//     //     // this is Rich's preferernce for coding rules
//     //     return noCode && noName;
//     // }

//     get parentWbsItem(): WbsItem | undefined {
//         const parentWbsItem = this._parentWbsItem;

//         if (!parentWbsItem && this.parentWbsItemId && this.wbsType) {
//             const parentWbsItemId = this.parentWbsItemId;
//             const parentWbsType = this.wbsType.parentWbsType;
//             if (parentWbsType) {
//                 const parentWbsItem = parentWbsType.wbsItems.firstOrDefault(wbsItem => wbsItem.id === parentWbsItemId) as WbsItem;
//                 if (parentWbsItem)
//                     this._parentWbsItem = parentWbsItem;
//             }
//         }

//         return parentWbsItem;
//     }

//     set parentWbsItem(wbsItem: WbsItem | undefined) {
//         this._parentWbsItem = wbsItem;
//         if (wbsItem)
//             this.parentWbsItemId = wbsItem.id;
//         else
//             this.parentWbsItemId = "";
//     }

//     // this is just to paper over some differences between cost library WbsItem and estimate WbsItem
//     get parent(): WbsItem | undefined {
//         return this.parentWbsItem;
//     }

//     set parent(wbsItem: WbsItem | undefined) {
//         this.parentWbsItem = wbsItem;
//     }

//     set wbsType(value: WbsType | undefined) {
//         this._wbsType = value;
//         this.wbsTypeId = value ? value.id : "";
//     }

//     get wbsType(): WbsType | undefined {
//         return this._wbsType;
//     }

//     get typeDisplayName(): string {
//         return WbsItem.typeDisplayName;
//     }

//     // get serverRoute(): string {
//     //     return WbsItem.serverRoute;
//     // }

//     get isUnassignedWbsItem(): boolean {
//         return FlagField.testFlag(this.wbsItemFlags, WbsItemFlags.IsUnassignedWbs);
//     }

//     get hasKeyQtyType(): boolean {
//         //TODO: implement when we add keyqtyytypes
//         return false;
//     }

//     get codeAndName(): string {
//         let result = "";

//         if (this.code)
//             result += this.code;

//         result += "\t";

//         if (this.name)
//             result += this.name;

//         return result;
//     }

//     set codeAndName(value: string) {
//         if (value) {    // Filters out undef, null and ''
//             const parts = value.split("\t");
//             this.code = parts[0];
//             if (parts.length > 1) {
//                 this.name = parts[1];
//             }
//         }
//     }

//     public static createUnassignedWbsItem(estimateId: string, id: string, wbsType: WbsType): WbsItemLike | undefined {
//         let unassignedItem: WbsItemLike | undefined;
//         //if (wbsType) {
//         unassignedItem = new WbsItem(estimateId, id);
//         unassignedItem.wbsType = wbsType;
//         unassignedItem.wbsTypeId = wbsType.id;
//         unassignedItem.wbsItemFlags = FlagField.setFlag(unassignedItem.wbsItemFlags, WbsItemFlags.IsUnassignedWbs);
//         unassignedItem.name = wbsType.unassignedWbsItemName;
//         unassignedItem.code = "";

//         if (wbsType.parentWbsType) {
//             unassignedItem.parentWbsItem = wbsType.parentWbsType.unassignedWbsItem;
//         }
//         //}

//         return unassignedItem;
//     }


//     // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
//     // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
//     // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
//     // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
//     // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.
//     // public idChanged(idOriginal: string, idNew: string): void {
//     //     //let idOriginal = this.id;
//     //     if (idNew !== idOriginal) {
//     //         // if (this.estimate) {
//     //         //     this.estimate.wbsItems.forEach(wi => { if (wi.parentWbsItemId == idOriginal) wi.parentWbsItemId = idNew; });
//     //         //     this.estimate.wbsTypes.forEach(wt => { wt.wbsItems.forEach(wi => { if (wi.parentWbsItemId == idOriginal) wi.parentWbsItemId = idNew; }); });

//     //         //     let wbsType = this.wbsType;
//     //         //     if (!wbsType && this.wbsTypeId)
//     //         //         wbsType = this.wbsType = this.estimate.wbsTypes.getById(this.wbsTypeId);

//     //         //     if (wbsType) {
//     //         //         wbsType.wbsItems.removeById(idOriginal);
//     //         //         this.id = idNew;
//     //         //         wbsType.wbsItems.add(this);
//     //         //     }
//     //         // }
//     //     }
//     // }

//     // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
//     //     let wbsType = this.wbsType;

//     //     let name = wbsType == undefined ? "(new WBS item)" : "(new " + wbsType.name + " item)";// TODO: nomenclature
//     //     return { fieldName: FieldPath.nameof<WbsItem>("name"), value: name };
//     // }

//     // This can be called before a record field is changed by the user to make sure that the change does not cause a
//     // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
//     // public uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
//     //     let collision = false;

//     //     if (!this.wbsType)
//     //         return false;

//     //     // NOTE: this is all the wbsItems of the given WbsType, not all the wbsItems in the estimate
//     //     let allWbsItems = this.wbsType.wbsItems.getAll();

//     //     let isCodeField = fieldName == FieldPath.nameof<WbsItem>("code");
//     //     let isNameField = fieldName == FieldPath.nameof<WbsItem>("name");
//     //     let isWbsTypeField = fieldName == FieldPath.nameof<WbsItem>("wbsTypeId");

//     //     if ( ! (isCodeField || isNameField || isWbsTypeField))
//     //         return false;

//     //     let code = this.code;
//     //     if (isCodeField) {
//     //         // no change made?
//     //         if (code == value)
//     //             return false;

//     //         code = value;
//     //     }

//     //     let name = this.name;
//     //     if (isNameField) {
//     //         // no change made?
//     //         if (name == value)
//     //             return false;

//     //         name = value;
//     //     }

//     //     let wbsTypeId = this.wbsTypeId;
//     //     if (isWbsTypeField) {
//     //         // no change made?
//     //         if (wbsTypeId == value)
//     //             return false;

//     //         wbsTypeId = value;
//     //     }



//     //     if (this.wbsType) {
//     //         let codeKey = (this.wbsType.wbsTypeFlags & WbsTypeFlags.CodeKey) != 0;
//     //         let nameKey = (this.wbsType.wbsTypeFlags & WbsTypeFlags.NameKey) != 0;
//     //         let test: (wbsItem: WbsItem) => boolean;

//     //         if (codeKey && nameKey) {
//     //             if (code == "" && name == "")
//     //                 return false;

//     //             test = (wbsItem: WbsItem): boolean => {
//     //                 return wbsItem.id != this.id && wbsItem.code == code && wbsItem.name == name && wbsItem.wbsTypeId == wbsTypeId;
//     //             };
//     //         } else if (codeKey) {
//     //             if (code == "")
//     //                 return false;

//     //             test = (wbsItem: WbsItem): boolean => {
//     //                 return wbsItem.id != this.id && wbsItem.code == code && wbsItem.wbsTypeId == wbsTypeId;
//     //             };
//     //         } else {
//     //             if (name == "")
//     //                 return false;

//     //             test = (wbsItem: WbsItem): boolean => {
//     //                 return wbsItem.id != this.id && wbsItem.name == name && wbsItem.wbsTypeId == wbsTypeId;
//     //             };
//     //         }

//     //         collision = allWbsItems.any(test);
//     //     }

//     //     return collision;
//     // }

//     public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
//         //const isGroupRow = this instanceof WbsItemGroupRow;
//         const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);

//         let quantity = Undefined.toZero(this.quantity);
//         const unitCost = Undefined.toZero(this.unitCost);
//         const total = Undefined.toZero(this.total);

//         //if (!isGroupRow) { TODO if we ever support wbsitem group rows

//             switch (fieldNameChanged) {
//                 case FieldPath.nameof<WbsItem>("quantity"):
//                 case FieldPath.nameof<WbsItem>("unitCost"): {
//                     if (total !== quantity * unitCost) {
//                         const previous = this.total;
//                         this.total = quantity * unitCost;
//                         trackableChangeUpdate.addFieldChange(WbsItem.nameof("total"), previous, this.total);
//                     }
//                     break;
//                 }

//                 case FieldPath.nameof<WbsItem>("total"): {
//                     if (quantity === 0) {
//                         quantity = 1;
//                         const previous = this.quantity;
//                         this.quantity = 1;
//                         trackableChangeUpdate.addFieldChange(WbsItem.nameof("quantity"), previous, this.quantity);
//                     }

//                     if (unitCost !== total / quantity) {
//                         const previous = this.unitCost;
//                         this.unitCost = total / quantity;
//                         trackableChangeUpdate.addFieldChange(WbsItem.nameof("unitCost"), previous, this.unitCost);
//                     }
//                     break;
//                 }
//             }
//         //else {
//         //
//         //}

//         return trackableChangeUpdate;
//     }

//     public fieldChangeRequiresRecalc(fieldName: string): boolean {
//         if (fieldName === FieldPath.nameof<WbsItem>("code") || fieldName === FieldPath.nameof<WbsItem>("name"))
//             return false;

//         return true;
//     }
//     /*
//     public userChangedField(fieldName: string, value: any): boolean {
//         const oldValue = this.getFieldValue(fieldName);
//         const newValue = value;
//         const oldType = typeof oldValue;
//         const newType = typeof newValue;

//         // was there a change actually made?
//         if (oldValue === newValue)
//             return false;

//         // was there a change actually made (if we treat undefined original value as default type value)?
//         if (oldValue === undefined) {
//             if (newValue === 0 || newValue === "" || newValue === false)
//                 return false;
//         }

//         if (this.uniqueCollisionOnFieldChange(fieldName, value)) {
//             this.reportFieldChangeUniquenessError(fieldName, value);
//             return false;
//         }

//         //Logger.assert(oldType === newType, "Old and new have different types: " + oldType + ", " + newType);

//         this.setFieldValue(fieldName, newValue);

//         if (this.fieldChangeRequiresRecalc(fieldName)) {
//             this.recalcOnFieldChange(fieldName);
//         }

//         return true;
//     }
// */

//     get totalingFields(): string[] {

//         const fields: string[] = [FieldPath.nameof<WbsItem>("total")];

//         // if (this.estimate && this.wbsType && this.wbsType.isJobCostCategoryType) {
//         //     //let costTypes = this.estimate.getCostTypesAsArray();
//         //     this.estimate.costTypes.forEach(costType => {
//         //         let fieldName = FieldPath.nameof<WbsItem>("costTypeTotals") + "." + costType.code + "." + FieldPath.nameof<WbsItemCostTypeTotal>("total");
//         //         fields.push(fieldName);
//         //     });
//         // }

//         return fields;
//     }

//     // copy the "normal" unique fields from an WbsItem to this
//     clone(copyTo?: WbsItem): WbsItem {
//         const defaultKeys = this.defaultObjectKeys();
//         const copyFrom = this;

//         if ( ! copyTo)
//           copyTo = new WbsItem(copyFrom.estimate, copyFrom.id);

//         defaultKeys.forEach(propName => {
//             const fromVal = copyFrom[propName];
//             if (fromVal !== undefined)
//                 copyTo[propName] = fromVal;
//         });

//         return copyTo;        
//     }

//     public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
//         let allowed = true;

//         // basic rule - cannot edit grandtotal row
//         //allowed = (this.groupType !== ViewRecGroupType.GrandTotal);

//         //if (allowed) {
//             // TODO: this is the basics, may beed to add to these tests
//             switch (fieldName) {
//                 case FieldPath.nameof<WbsItem>("total"):
//                 case FieldPath.nameof<WbsItem>("unitCost"):
//                 {
//                     allowed = !this.hasKeyQtyType;
//                     break;
//                 }

//                 case FieldPath.nameof<WbsItem>("name"):
//                 case FieldPath.nameof<WbsItem>("code"):
//                 {
//                     allowed = !this.isUnassignedWbsItem;
//                     break;
//                 }
//             }
//         //}

//         return allowed;
//     }

//     getFieldValue(fieldName: string): any {
//         /*
//         if (this.groupType == ViewRecGroupType.GrandTotal) {
//             const nameof = <T>(name: keyof T) => name;
//             if (fieldName != nameof<WbsItem>("name") && this.wbsType != undefined) {
//                 let fieldInfo = this.wbsType.wbsItemFieldInfos.find(v => v.fieldName == fieldName);
//                 if (fieldInfo && fieldInfo.dataType != DataType.Number)
//                     return undefined;
//             }
//         }
//         */
//         const value = FieldPath.getValueFromPropertyPath(this, fieldName);

//         return value;
//     }

//     toDto(sparse: boolean = false): object {
//         const dto: any = {};
//         const defaultWbsItem = WbsItem.defaultRecord();
//         const defaultWbsItemKeys = this.defaultObjectKeys();

//         defaultWbsItemKeys.forEach(key => {
//             if (key !== WbsItem.nameof("id")) {
//                 if (this[key] !== undefined)
//                     dto[key] = this[key];
//                 else if (!sparse)
//                     dto[key] = defaultWbsItem[key];
//             }
//         });

//         return dto;
//     }

//     isUnassignedField(fieldName: string): boolean {
//         const parentWbsItemText = FieldPath.nameof<WbsItem>("parentWbsItem");
//         let parentWbsItem: WbsItem | undefined;

//         if (fieldName === parentWbsItemText)
//             parentWbsItem = this.parentWbsItem;
//         else {
//             const wbsItemsDot = parentWbsItemText + ".";
//             if (fieldName.startsWith(wbsItemsDot)) {
//                 if (fieldName.endsWith(parentWbsItemText)) {
//                     parentWbsItem = FieldPath.getValueFromPropertyPath(this, fieldName) as WbsItem;
//                 } else {
//                     const parts = fieldName.split(".");
//                     fieldName = "";
//                     for (let ix = 0; ix < parts.length - 1; ++ix)
//                         fieldName += parts[ix];

//                     parentWbsItem = FieldPath.getValueFromPropertyPath(this, fieldName) as WbsItem;
//                 }
//             }
//         }

//         if (parentWbsItem === undefined || parentWbsItem.isUnassignedWbsItem)
//             return true;

//         return false;
//     }


//     public copyFieldValue(entityFrom: EstimatingEntity, fieldName: string): any {

//         // when copying a wbsItem's parent wbsItem fields, since wbsItem's are by ref, we just copy the ref, not the field
//         const parentWbsItem = FieldPath.nameof<WbsItem>("parentWbsItem");
//         const wbsItemsDot = parentWbsItem + ".";
//         if (fieldName.startsWith(wbsItemsDot)) {
//             fieldName = parentWbsItem;
//         }

//         const value = entityFrom.getFieldValue(fieldName);
//         if (typeof value === "undefined")
//             return value;


//         return this.setFieldValue(fieldName, value);
//     }

//     // getTypeFieldInfos(): FieldInfo[] {
//     //     // there is a cached verions of this on the wbsType
//     //     //if (this.wbsType)
//     //     //    return this.wbsType.wbsItemFieldInfos;

//     //     return EstimateFieldsLoader.getWbsTypeFieldInfos(this.estimate ? this.estimate.getFieldInfoTemplatesByTypeId(TypeId.WbsType): undefined);
//     // }

//     public clearWbsItemTotal() {
//         this.total = 0;
//         this.unitCost = 0;
//       // DVRBCB
//         // if (this.costTypeTotals) {
//         //     for (let prop in this.costTypeTotals) {
//         //         let wbsItemCostTypeTotal = this.costTypeTotals[prop] as WbsItemCostTypeTotal;
//         //         wbsItemCostTypeTotal.total = 0;
//         //         wbsItemCostTypeTotal.unitCost = 0;
//         //     }
//         // }
//     }

//     public addToWbsItemCostTypeTotals(code: string, valueToAdd: number) {
//         // DVRBCB
//         // if (valueToAdd) {
//         //     if (!this.costTypeTotals)
//         //         this.costTypeTotals = {};

//         //     let wbsItemCostTypeTotal = this.costTypeTotals[code] as WbsItemCostTypeTotal;
//         //     if (!wbsItemCostTypeTotal) {
//         //         wbsItemCostTypeTotal = new WbsItemCostTypeTotal(0, 0);
//         //         this.costTypeTotals[code] = wbsItemCostTypeTotal;
//         //     }

//         //     wbsItemCostTypeTotal.total += valueToAdd;
//         //     wbsItemCostTypeTotal.unitCost = 0;
//         //     if (this.quantity)
//         //         wbsItemCostTypeTotal.unitCost = wbsItemCostTypeTotal.total / this.quantity;
//         // }
//     }

//     // // is the given field on this item in the incomplete state
//     // isFieldNameIncomplete(fieldName: string): boolean {
//     //     if (fieldName === FieldPath.nameof<WbsItem>("code")) {
//     //         if (this.isIncomplete) {
//     //             if (!this.code && this.wbsType && this.wbsType.wbsItemsHaveCodes)
//     //                 return true;
//     //         }
//     //     } else if (fieldName === FieldPath.nameof<WbsItem>("name")) {
//     //         if (this.isIncomplete) {
//     //             if (!this.name && this.wbsType && ! this.wbsType.wbsItemsHaveCodes)
//     //                 return true;
//     //         }
//     //     }

//     //     return false;
//     // }

//     public static categorizeWbsItemFields(fields: FieldInfo[]): DisplayCategory[] {
//       const displayCategories: DisplayCategory[] = [];
//       let category: DisplayCategory;
//       let members: FieldInfo[];
//       // remove any any id fields.

//       if (environment.env !== "dev")
//         members = fields.filter(f => !(f.fieldName === "id" || f.fieldName.endsWith("Id")));
//       else  
//         members = fields;

//       category = new DisplayCategory("", "", members);
//       displayCategories.push(category);

//       displayCategories.forEach(dc => {
//           dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
//           dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
//       });

//       return displayCategories;
//   }

// }

// export class WbsItemCostTypeTotal {
//     constructor(public total: number, public unitCost: number) {
//     }
// }

// // DVRBCB
// // this is an idea for not carrying about a group type on an estrec
// export class WbsItemGroupRow extends WbsItem  {//implements EstimatingGroupEntity {
//     //level: number;
//     //sorts: ViewSortInfo[];
//     //groupType: ViewRecGroupType;

//     constructor(estimateOrEstimateId: string | Estimate, id: string = "", parentWbsTypeOrWbsTypeId?: string | WbsType, parentWbsItemId?: string) {
//         super(estimateOrEstimateId, id, "", parentWbsTypeOrWbsTypeId, parentWbsItemId);
//     }

// //     addSubtractCopyNumbers(fromRec: WbsItem, fieldNames: Array<string>, mode: number, createProps: boolean): void {
// //         for (let propName of fieldNames) {
// //             let fromValue = fromRec.getFieldValue(propName);
// //             let fromType = typeof fromValue;
// //             let isFromNumber = (fromType === "number");

// //             if (!isFromNumber && fromType === "undefined") {
// //                 fromValue = 0;
// //                 isFromNumber = true;
// //             }

// //             if (isFromNumber) {
// //                 let toVal = this.getFieldValue(propName);

// //                 if (typeof (toVal) !== "number") {
// //                     if (!createProps)
// //                         continue;

// //                     this.setFieldValue(propName, 0);
// //                     toVal = 0;
// //                 }

// //                 switch (mode) {
// //                     case 1:
// //                         toVal = toVal + fromValue;
// //                         break;
// //                     case -1:
// //                         toVal = toVal - fromValue;
// //                         break;
// //                     case 0:
// //                         toVal = fromValue;
// //                         break;
// //                 }

// //                 this.setFieldValue(propName, toVal);
// //             }
// //         }
// //     }

// //     zeroOutTotals(): void {
// //         let fieldNames = this.totalingFields;

// //         for (let propName of fieldNames) {
// //             let value = this.getFieldValue(propName);

// //             if (typeof (value) == "number")
// //                 this.setFieldValue(propName, 0);
// //         }
// //     }

// //     addToTotals(fromRec: WbsItem, createProps: boolean): void {
// //         let fieldNames = this.totalingFields;
// //         this.addSubtractCopyNumbers(fromRec, fieldNames, 1, createProps);
// //     }

// //     subtractFromTotals(fromRec: WbsItem, createProps: boolean): void {
// //         let fieldNames = this.totalingFields;
// //         this.addSubtractCopyNumbers(fromRec, fieldNames, -1, createProps);
// //     }

// //     copyTotals(fromRec: WbsItem, createProps: boolean): void {
// //         let fieldNames = this.totalingFields;
// //         this.addSubtractCopyNumbers(fromRec, fieldNames, 0, createProps);
// //     }

// //     totalsComplete(): void {
// //         this.recalcOnFieldChange(FieldPath.nameof<WbsItem>("quantity"), undefined, undefined);
// //     }

// //     getFieldValue(fieldName: string): any {
// //         let viewSortInfo = this.sorts as ViewSortInfo[];

// //         if (this.groupType == ViewRecGroupType.GrandTotal) {
// //             if (fieldName != FieldPath.nameof<WbsItem>("name") && this.wbsType != undefined) {
// //                 //let fieldInfo = this.wbsType.wbsItemFieldInfos.find(v => v.fieldName == fieldName);
// //                 let fieldInfo = this.getTypeFieldInfos().find(v => v.fieldName == fieldName);
// //                 if (fieldInfo && fieldInfo.dataType != DataType.Number)
// //                     return undefined;
// //             }
// //         }

// //         fieldName = GroupOverrideUtils.getOverrideFieldName(this, fieldName, viewSortInfo);

// //         let value = FieldPath.getValueFromPropertyPath(this, fieldName);

// //         return value;
// //     }

// //     public fieldChangeAllowed(fieldName: string): boolean {
// //         let allowed = true;

// //         if (!this.estimate)
// //             return false;

// //         // basic rule - cannot edit grandtotal row
// //         allowed = (this.groupType !== ViewRecGroupType.GrandTotal);
// //         if (allowed)
// //             allowed = super.fieldChangeAllowed(fieldName);

// //         return allowed;
// //     }
// // }

// // This is just an idea for a way to to show a hierachical grid of, for example CSI, and have a way
// // to type into a placeholder row.  Purely speculative!
// /*
// export class WbsItemToAddPlaceholder extends WbsItem {

//     constructor(estimateOrEstimateId: number | Estimate, id: number = 0, parentWbsTypeOrId: WbsType | number, parentWbsItemId?: number) {
//         super(estimateOrEstimateId, id, "", parentWbsTypeOrId, parentWbsItemId);
//     }

//     getFieldValue(fieldName: string): any {
//         const nameof = <T>(name: keyof T) => name;
//         let value;

//         if (fieldName == nameof<WbsItem>("name") && this.wbsType && ! this.wbsType.wbsItemsHaveCodes)
//             value = "(enter a Name to create a new item)";
//         else if (fieldName == nameof<WbsItem>("name") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
//             value = "(enter a Code to create a new item)";
//         else
//             value = FieldPath.getValueFromPropertyPath(this, fieldName);

//         return value;
//     }

//     rowCreated(row: WijmoRow): void {
//         if (this.estimate && this.estimate.tempHideWbsItemEditRows)
//             row.visible = false;
//     }

//     isUnassignedField(fieldName: string): boolean {
//         const nameof = <T>(name: keyof T) => name;
//         let result = false;

//         if (fieldName == nameof<WbsItem>("name") && this.wbsType && !this.wbsType.wbsItemsHaveCodes)
//             result = true;
//         else if (fieldName == nameof<WbsItem>("code") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
//             result = true;

//         return result;
//     }

//     public fieldChangeAllowed(fieldName: string): boolean {
//         const nameof = <T>(name: keyof T) => name;
//         let allowed = false;

//         if (this.estimate == undefined)
//             return false;

//         if (fieldName == nameof<WbsItem>("name") && this.wbsType && !this.wbsType.wbsItemsHaveCodes)
//             allowed = true;
//         else if (fieldName == nameof<WbsItem>("code") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
//             allowed = true;

//         return allowed;
//     }

//     public userChangedField(fieldName: string, value: any): boolean {
//         if (this.uniqueCollisionOnFieldChange(fieldName, value)) {
//             this.reportFieldChangeUniquenessError(fieldName, value);
//             return false;
//         }


//         const nameof = <T>(name: keyof T) => name;
//         const oldValue = this.getFieldValue(fieldName);
//         const newValue = typeof value == "string" ? value : "";
//         if (this.estimate) {
//             let newItem = new WbsItem(this.estimate, this.estimate.getNextNewRecordId(), this.name, this.wbsType, this.parentWbsItem ? this.parentWbsItem.id : 0);
//             if (newItem) {
//                 if (fieldName == nameof<WbsItem>("name") && this.wbsType && !this.wbsType.wbsItemsHaveCodes)
//                     newItem.name = newValue;
//                 else if (fieldName == nameof<WbsItem>("code") && this.wbsType && this.wbsType.wbsItemsHaveCodes)
//                     newItem.code = newValue;

//                 newItem.wbsTypeId = this.wbsTypeId;
//                 newItem.wbsType = this.wbsType;
//                 if (!newItem.wbsType && newItem.wbsTypeId)
//                     newItem.wbsType = this.estimate.getWbsTypeById(newItem.wbsTypeId);

//                 if (newItem.wbsType != undefined) {
//                     newItem.wbsType.addWbsItem(newItem);
//                     this.estimate.newRecordCreated(newItem);
//                 }

//                 const message = {
//                     id: "",
//                     type: SpreadsheetMessages.insertRecordBefore,
//                     isExternal: true,
//                     content: {
//                         recordType: newItem.getRecType(),
//                         insertItemId: newItem.id,
//                         beforeItemId: this.id,
//                         editRows: true
//                     }
//                 };

//                 this.estimate.messageService.sendMessage(message);
//             }
//         }

//         return oldValue !== newValue;
//     }
//     */
// }

// /*
// export class WbsItemRecalc {
//     public recalcOnFieldChange(wbsItem: WbsItem,  fieldNameChanged: string, newValue: number, oldValue: number): FieldChangeSet {
//         const isGroupRow = this instanceof WbsItemGroupRow;
//         const fieldChangeSet = new FieldChangeSet();
//         let quantity = Undefined.toValue(wbsItem.quantity, 0);
//         let total = Undefined.toValue(wbsItem.total, 0);

//         if (!isGroupRow) {
//             switch (fieldNameChanged) {
//                 case FieldPath.nameof<WbsItem>("quantity"): {
//                     let unitCost: number;
//                     quantity = newValue;
//                     if (quantity)
//                         unitCost = total / quantity;
//                     else
//                         unitCost = 0;

//                     if (quantity != wbsItem.quantity)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("quantity"), quantity, wbsItem.quantity));
//                     if (unitCost != wbsItem.unitCost)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("unitCost"), unitCost, wbsItem.unitCost));

//                     break;
//                 }

//                 case FieldPath.nameof<WbsItem>("unitCost"): {
//                     let unitCost = Undefined.toValue(wbsItem.unitCost, 0);
//                     if (unitCost)
//                         quantity = total / unitCost;
//                     else
//                         quantity = 0;

//                     if (unitCost != wbsItem.unitCost)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("unitCost"), unitCost, wbsItem.unitCost));
//                     if (quantity != wbsItem.quantity)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("quantity"), quantity, wbsItem.quantity));
//                     break;
//                 }

//                 case FieldPath.nameof<WbsItem>("total"): {
//                     let unitCost = Undefined.toValue(wbsItem.unitCost, 0);

//                     total = newValue;
//                     if (quantity != 0)
//                         unitCost = total / quantity;

//                     if (total != wbsItem.total)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("total"), total, wbsItem.total));
//                     if (unitCost != wbsItem.unitCost)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("unitCost"), unitCost, wbsItem.unitCost));
//                     break;
//                 }
//             }
//         } else {
//             switch (fieldNameChanged) {
//                 case FieldPath.nameof<WbsItem>("quantity"): {
//                     let unitCost = Undefined.toValue(wbsItem.unitCost, 0);

//                     const quantity = newValue;
//                     if (quantity != 0)
//                         unitCost = total / quantity;

//                     if (quantity != wbsItem.quantity)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("quantity"), quantity, wbsItem.quantity));
//                     if (unitCost != wbsItem.unitCost)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("unitCost"), unitCost, wbsItem.unitCost));
//                     break;
//                 }

//                 case FieldPath.nameof<WbsItem>("total"): {
//                     const quantity = Undefined.toValue(wbsItem.quantity, 0);
//                     let unitCost = Undefined.toValue(wbsItem.unitCost, 0);
//                     total = newValue;
//                     if (quantity != 0)
//                         unitCost = total / quantity;

//                     if (total != wbsItem.total)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("total"), total, wbsItem.total));
//                     if (unitCost != wbsItem.unitCost)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("unitCost"), unitCost, wbsItem.unitCost));
//                     break;
//                 }

//                 case FieldPath.nameof<WbsItem>("unitCost"): {
//                     const unitCost = newValue;
//                     total = unitCost * quantity;

//                     if (unitCost != wbsItem.unitCost)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("unitCost"), unitCost, wbsItem.unitCost));
//                     if (total != wbsItem.total)
//                         fieldChangeSet.addChange(new FieldChange(WbsItem.nameof("total"), total, wbsItem.total));
//                     break;
//                 }
//             }
//         }

//         return fieldChangeSet;
//     }

// }
// */
