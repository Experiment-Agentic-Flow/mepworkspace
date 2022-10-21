import { WbsHierarchy } from "./wbs-hierarchy-type-item";
export { WbsHierarchy };

// Moved this code to wbs-hiearchy-type-item.ts
// This was done to eliminate the need for WbsHierarchyLike, which was needed to avoid circular references. 
// Having the three related clases in one file eliminates circular reference, and the "XyxLike" interefaces were annoying to use
/*
import { EstimatingEntity } from './TwineRec'
import { Estimate } from './Estimate'
import { WbsType} from './WbsType'

import { FieldValueRec } from "@hcworkspace/ecui/utils-common";
import { TrackableChangeUpdate, ViewRecParent } from '@hcworkspace/ecui/ui-common'
import { TypeId } from './TypeId'
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldPath } from "@hcworkspace/ecui/utils-common";

// tslint:disable:member-ordering

export class WbsHierarchyBase extends EstimatingEntity {
    // id is now is part of base class EstimatingEntity
    //id: number; //primary key

    name: string;
    code: string;
    wbsTypeClient: WbsTypeClients;
    isOnline: boolean;
}

export class WbsHierarchy extends WbsHierarchyBase implements FieldValueRec, ViewRecParent {
    static typeId = TypeId.WbsHierarchy;
    static nameof = (name: keyof WbsHierarchy) => name;
    // TODO: Remove?
    static typeDisplayName = "Wbs Hierarchy";  // nomenclature (from ProjectSight?)

    public wbsTypes: WbsType[];

    // TEMP.  We really need to get rid of this rootWorkBreakDownTypeId being diff from the hierarchy wbstype id 
    public rootWorkBreakDownTypeId: string; 

    constructor(estimateOrEstimateId: string | Estimate, id: string, name?: string, code?: string) {
        super(estimateOrEstimateId, WbsType.typeId, id);

        this.name = name || "";
        this.code = code ? code : name.toIdentifier();

        this.initialize();
    }

    private initialize() {
        this.wbsTypes = [];
    }

    private static defaultWbsHierarchy: WbsHierarchy;
    private static defaultWbsHierarchyObject: object;

    // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
    // also a record that contains only the basic fields (be they properties or actual field)).
    // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultObhect to get a list of field names.
    private static setUpDefaults() {
        const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
        const defaultRec = { ...defaultEstimatingEntity } as WbsHierarchy;
        const defaultObject = {};
        Object.assign(defaultObject, EstimatingEntity.defaultObject());

        Object.setPrototypeOf(defaultRec, WbsHierarchy.prototype);

        defaultObject[FieldPath.nameof<WbsHierarchy>("id")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("estimateId")] = "";

        defaultObject[FieldPath.nameof<WbsHierarchy>("order")] = 0;

        defaultObject[FieldPath.nameof<WbsHierarchy>("name")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("code")] = "";
        defaultObject[FieldPath.nameof<WbsHierarchy>("wbsTypeClient")] = 0;
        defaultObject[FieldPath.nameof<WbsHierarchy>("isOnline")] = false;

        Object.assign(defaultRec, defaultObject);
        WbsHierarchy.defaultWbsHierarchy = defaultRec;
        WbsHierarchy.defaultWbsHierarchyObject = defaultObject;
    }

    static defaultRecord(): WbsHierarchy {
        if (WbsHierarchy.defaultWbsHierarchy === undefined)
            WbsHierarchy.setUpDefaults();

        return WbsHierarchy.defaultWbsHierarchy;
    }

    static defaultObject(): object {
        if (WbsHierarchy.defaultWbsHierarchyObject === undefined)
            WbsHierarchy.setUpDefaults();

        return WbsHierarchy.defaultWbsHierarchyObject;
    }

    static defaultObjectKeys(): string[] {
        if (WbsHierarchy.defaultWbsHierarchyObject === undefined)
            WbsHierarchy.setUpDefaults();

        return Object.keys(WbsHierarchy.defaultObject());
    }

    defaultObjectKeys(): string[] {
        return WbsHierarchy.defaultObjectKeys();
    }

    toDto(sparse: boolean = false): object {
        const dto: any = {};
        const defaultWbsHierarchy = WbsHierarchy.defaultRecord();
        this.defaultObjectKeys().forEach(key => {
            if (this[key] !== undefined)
                dto[key] = this[key];
            else if (!sparse)
                dto[key] = defaultWbsHierarchy[key];
        });

        return dto;
    }

    fromDto(dto: object, sparse: boolean = false): void {
        const defaultWbsHierarchy = WbsHierarchy.defaultRecord();
        const defaultWbsHierarchyKeys = this.defaultObjectKeys();

        defaultWbsHierarchyKeys.forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse)
                this[key] = defaultWbsHierarchy[key];
        });
    }


    public getAllChildren(typeId: string): WbsType[] {
        return typeId === TypeId.WbsType ? this.wbsTypes : [];
    }

    //
        // static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
        //     const WbsHierarchy = new WbsType(estimate, estimate.getNextNewRecordId(), "(new wbs type)", "", 0);  // TODO: nomenclature
        //     estimate.setWbsType(wbsType);
        //     return wbsType;
        // }
    //

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    // public get isIncomplete(): boolean {
    //     const noCode =  this.code === undefined || this.code === null || this.code === "";
    //     return noCode;
    // }

    get typeDisplayName(): string {
        return WbsHierarchy.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return WbsHierarchy.serverRoute;
    // }


//    static getHierarchiesFromWbsTypeDto(estimateId: string, wbsTypeDtos: WbsTypeDto[]): WbsHierarchy[] {
//         let wbsHierarchies = [];
//         const set = new Set(wbsTypeDtos.map (wt => wt.rootWorkBreakDownTypeId));
//         const uniqueIds = Array.from(set);
//         uniqueIds.forEach(id => {
//             let wbsTypeSet = wbsTypeDtos.filter(wt => wt.rootWorkBreakDownTypeId == id);
//             if (wbsTypeSet.length > 1) {
//                 let wbsHierarchy = new WbsHierarchy(estimateId, "");
//                 wbsHierarchy.id = id;

//                 wbsTypeSet.forEach(wt => {
//                     let wbsType = new WbsType(estimateId, wt.id, wt.name, wt.code);
//                     wbsType.fromDto(wt);

//                   wbsType.wbsHierarchyId = wbsHierarchy.id;
//                   wbsType.wbsHierarchy = wbsHierarchy;
//                 });,

//                 wbsHierarchy.name = wbsTypeSet[0].name;
//                 wbsHierarchy.wbsTypes = wbsTypeSet.slice(1);
//                 wbsHierarchies.push(wbsHierarchy);
//             }
//         });

//     return wbsHierarchies;
//     }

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

    public getFieldValue(fieldName: string): any {
        //if (this.groupType == ViewRecGroupType.GrandTotal) {
        //    return undefined;
        //}

        const value = FieldPath.getValueFromPropertyPath(this, fieldName);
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

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): TrackableChangeUpdate {
      const trackableChangeUpdate = new TrackableChangeUpdate(this.id, this.typeId, fieldNameChanged, oldValue, newValue);
          
      return trackableChangeUpdate;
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
*/