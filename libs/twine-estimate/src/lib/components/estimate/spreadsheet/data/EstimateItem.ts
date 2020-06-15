import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";


import { EstimatingEntity, EstimatingGroupEntity } from "./TwineRec"
import { Estimate } from "./Estimate"
//import { WbsItem } from "./WbsItem"
import { WbsItemLike as WbsItem } from "./WbsLike"
//import { WbsType } from "./WbsType"
import { WbsTypeLike as WbsType } from "./WbsLike"
import { CostItem, CostItemBase } from "./CostItem"
import { CostType } from "./CostType"
import { CostCenter } from "./CostCenter"
//OTM import { WbsLink } from "./WbsLink";
import { RepositoryById } from "../util/RepositoryById";
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec'
import { FieldPath } from "../field/FieldPath";
import { EstimateFieldsLoader } from "./EstimateFieldsLoader"
import { FieldInfo } from "../field/FieldInfo"
import { ViewSortInfo, GroupOverrideUtils } from "../view/ViewInfo"
import { TypeId } from './TypeId';
import { SimpleChanges } from "@angular/core"
import { Undefined } from '../util/undefined';
import { DisplayCategory } from "../util/displaycategory";
import { environment } from "apps/twineui/src/environments/environment";
import { JsonPatch } from "@hcworkspace/twine-persist";

// tslint:disable:member-ordering

export class EstimateItemBase extends EstimatingEntity {
     constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, EstimateItem.typeId, id);
    }
 
    // where this estimate item came from
    costLibraryId: string;
    costLibraryItemId: string;
    createdDate: Date;

    formulaId: string;

    code: string;
    description: string;
    takeoffQuantity: number;
    takeoffQuantityAdjusted: number;
    takeoffQuantityMultiplier: number;
    takeoffUnit: string;
    totalUnitCost: number;
    total: number;
    grossUnitCost: number;
    grossTotal: number;
    partNumber: string;
    priceCode: string;
    note: string;
    memo: string;

    // these is for the DTOs only!!!
    costs: { [costTypeCode: string]: CostItemBase; };
    
    // this is for the DTOs only!!!
    workBreakDownIds: { [wbsTypeCode: string]: string; };
    
   // TODO: This is experimental
    // if non-0 this is an assembly member
    parentItemId: string;

    // TODO: This is experimental
    // if non-0 this is an assembly header
    assemblyHeaderId: string;
   
}


export class EstimateItem extends EstimateItemBase {
    static typeId = TypeId.EstimateItem;
    static nameof = (name: keyof EstimateItem) => name;
    static typeDisplayName = "Estimate Item"; // nomenclature
    //static serverRoute = "estimating/estimateitems";
    //private _keyWbsItem: WbsItem | undefined;

    // TODO: this is TEMP for processing bad data from the EstTakeofService.  Bad data might just be malformed items
    // because we have change the definition som much we have to trash what is out there (DURING DEVELOPMENT!)
    invalidItem = false;


    wbsItemsByCode: { [wbsTypeCode: string] : WbsItem; };
    costItemsByCode: { [costTypeCode: string]: CostItem; };
    
 
    //costCentersByCode: object;
    //private _costItems: CostItem[];

    // costItems on the estimateItem are not stored in a repository, they are just a distionary,
    // so we have this available as an easy way if you need all the costItems as an array.
    //public get costItemsAsArray(): CostItem[] {
    public getCostItemsAsArray(): CostItem[] {
        let ccis: CostItem[] = [];
        if (this.costItemsByCode) {
            Object.keys(this.costItemsByCode).forEach(key => ccis.push(this.costItemsByCode[key]));
        }

        return ccis;
    }

    wbsItems: RepositoryById<WbsItem>;
    //costItems: RepositoryById<CostItem>;
    //costCenters: RepositoryById<CostCenter>;

    childItems: EstimateItem[];
    parentItems: EstimateItem[];

    costHistory: CostHistory;

    // TODO: This is experimental
    // if non-0 this is an assembly member
    parentItemId: string;

    // TODO: This is experimental
    // if non-0 this is an assembly header
    assemblyHeaderId: string;

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);

        this.initialize();
    }

    public unitTestAccessToInititalize() {
        this.initialize();
    }
  
    private initialize() {
        this.childItems = [];
        this.parentItems = [];

        //if (!this.costCentersByCode)
        //    this.costCentersByCode = {};

        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        if (!this.wbsItemsByCode)
            this.wbsItemsByCode = {};

        //this.costItems = new RepositoryById<CostItem>(costItem => this.addCostItemByCode(costItem), costItem => this.removeCostItemByCode(costItem));
        this.wbsItems = new RepositoryById<WbsItem>(wbsItem => this.addWbsItemByCode(wbsItem), wbsItem => this.removeWbsItemByCode(wbsItem));
        //this.costCenters = new RepositoryById<CostCenter>(costCenter => { }, costCenter => { });

        
        // TODO remove this once we have this sorted out in the correct place
        if (this.takeoffQuantityMultiplier == 0 || this.takeoffQuantityMultiplier == undefined)
            this.takeoffQuantityMultiplier = 1;

        if (this.takeoffQuantity == undefined)
            this.takeoffQuantity = 0;
            
        this.takeoffQuantityAdjusted = this.takeoffQuantity * this.takeoffQuantityMultiplier;

        //if (this.order == 0)
        //    this.order = this.id;

    }

    // static promoteJSONRec(record: object, estimate: Estimate | undefined): EstimateItem {
    //     let estimateItem = record as EstimateItem;
    //     let test = false;

    //     if (typeof (record["id"]) == "number")
    //         record["id"] = record["id"].toString();

    //     Object.setPrototypeOf(estimateItem, EstimateItem.prototype);


    //     if (estimate != undefined) {
    //         estimateItem.estimate = estimate;
    //         estimateItem.estimateId = estimate.id;
    //     }

    //     estimateItem.typeId = EstimateItem.typeId;
    //     //estimateItem.groupType = ViewRecGroupType.None;

    //     estimateItem.initialize();

    //     return estimateItem;
    // }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): EstimateItem {
        let defaultRec = EstimatingEntity.defaultRecord() as EstimateItem;

        Object.setPrototypeOf(defaultRec, EstimateItem.prototype);

        defaultRec.id = "";
        defaultRec.estimateId = "";
        defaultRec.formulaId = "";

        defaultRec.order = 0;

        defaultRec.code = "";
        defaultRec.description = "";

        defaultRec.takeoffQuantity = 0;
        defaultRec.takeoffUnit = "";
        defaultRec.takeoffQuantityAdjusted = 0;
        defaultRec.takeoffQuantityMultiplier = 1;
        defaultRec.totalUnitCost = 0;
        defaultRec.total = 0;

        defaultRec.grossUnitCost = 0;
        defaultRec.grossTotal = 0;

        defaultRec.partNumber = "";
        defaultRec.priceCode = "";
        defaultRec.note = "";
        defaultRec.memo = "";
 
        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(EstimateItem.defaultRecord());
    }

    // return a EstimateItem that is safe for calling JSON.stringify, that has just
    // // the basic properties with no object references, privates, getter/setters etc.
    // jsonAble(): EstimateItem {
    //     return EstimatingEntity.cloneFromDefaultKeys(this) as EstimateItem;
    // }

    toDto(sparse: boolean = false): object {
        let dto: any = {};
        let defaultEstimateItem = EstimateItem.defaultRecord();
        Object.keys(defaultEstimateItem).forEach(key => {
            if (this[key] != undefined)
                dto[key] = this[key];
            else if (!sparse)
                dto[key] = defaultEstimateItem[key];
        });

        let costKey = FieldPath.nameof<EstimateItemBase>("costs");
        dto[costKey] = {};
        if (this.costs && Object.keys(this.costs).length) {
            Object.keys(this.costs).forEach(key => {
                let costItem = new CostItem(this.estimateId, "");
                costItem.fromDto(this.costs[key]);
                dto[costKey][key] = costItem.toDto();
            });
        } else if (this.costItemsByCode) {
            Object.keys(this.costItemsByCode).forEach(key => {
                let costItem = this.costItemsByCode[key];
                dto[costKey][key] = costItem.toDto();
            });
        }
        
        this.copyToWorkBreakDownIds();

        let wbsIdKey = FieldPath.nameof<EstimateItemBase>("workBreakDownIds");
        dto[wbsIdKey] = {};
 
        if (this.workBreakDownIds && Object.keys(this.workBreakDownIds).length) {
            dto[wbsIdKey] = this.workBreakDownIds;
        } else if (this.wbsItemsByCode) {
            Object.keys(this.wbsItemsByCode).forEach(key => {
                let wbsItem = this.wbsItemsByCode[key];
                dto[wbsIdKey][key] = wbsItem.id;
            });
        }


        return dto;
    }

    fromDto(dto: object, sparse: boolean = false): void {
        let defaultEstimateItem = EstimateItem.defaultRecord();
        let dtoCostsKey = FieldPath.nameof<EstimateItemBase>("costs");
        let takeOffUnitKeyWrong = "takeOffUnit";
        let dtoWorkBreakDownIdKey = FieldPath.nameof<EstimateItemBase>("workBreakDownIds")

        Object.keys(defaultEstimateItem).forEach(key => {
            if (dto[key] != undefined)
                this[key] = dto[key];
            else if (!sparse)
                this[key] = defaultEstimateItem[key];
        });

        // fix potential case error that needs to be fixed in the CostLibrary someday, "takeoff" as a prefix should always lowercase
        if (dto[takeOffUnitKeyWrong] != undefined)
            this.takeoffUnit = dto[takeOffUnitKeyWrong];
        
        let costs = dto[dtoCostsKey];
        // if (costs) {
        //     Object.keys(costs).forEach(costTypeCode => {
        //         if (this.costItemsByCode[costTypeCode] == undefined)
        //             this.costItemsByCode[costTypeCode] = new CostItem(this.estimateId, "");
        //         this.costItemsByCode[costTypeCode].fromDto(costs[costTypeCode]);
        //     });
        // }
        if (costs)
            this.costs = costs;
        else
            this.costs = {};
        

        let workBreakDownIds = dto[dtoWorkBreakDownIdKey]; 
        if (workBreakDownIds)
            this.workBreakDownIds = workBreakDownIds;
        else
            this.workBreakDownIds = {};
    }

    static initializeCalculationValues(estimateItem: EstimateItem) {
        if (estimateItem.takeoffQuantityMultiplier == 0 || estimateItem.takeoffQuantityMultiplier == undefined)
            estimateItem.takeoffQuantityMultiplier = 1;
        
        if (estimateItem.takeoffQuantity != undefined)
            estimateItem.takeoffQuantityAdjusted = estimateItem.takeoffQuantity * estimateItem.takeoffQuantityMultiplier;
        else
            estimateItem.takeoffQuantityAdjusted = 0;
    }   

  loadFromWorkBreakDownIds() {
      // copy in all the unassigned.  Many will get overwritten
      this.estimate.wbsTypes.forEach(wt => {
          this.wbsItems.add(wt.unassignedWbsItem);
      });

      // wire up correctly
      Object.keys(this.workBreakDownIds).forEach(wbsTypeCode => {
          let wbsItemId = this.workBreakDownIds[wbsTypeCode];
          let wbsItem = this.estimate.wbsItems.getById(wbsItemId);
          if (wbsItem) {
              this.wbsItems.add(wbsItem);
              while (wbsItem.parentWbsItem) {
                  this.wbsItems.add(wbsItem.parentWbsItem);
                  wbsItem = wbsItem.parentWbsItem;
              }
          }
      });
      
    }

    copyToWorkBreakDownIds() {
        let wbsTypesToCopy = [];
        this.workBreakDownIds = {};

        // swlwct only the lowest level wbsTypes
        this.estimate.wbsTypes.forEach(wt => {
            if (!wt.wbsHierarchy) {
                wbsTypesToCopy.push(wt);
            } else {
                if (wt.wbsHierarchy.wbsTypes.last() == wt)
                    wbsTypesToCopy.push(wt);
            }
        });


        wbsTypesToCopy.forEach(wbsType => {
            let wbsItem = this.wbsItemsByCode[wbsType.code];
            if (wbsItem && !wbsItem.isUnassignedWbsItem) {
                let key = wbsType.code.split("#")[0];
                this.workBreakDownIds[key] = wbsItem.id;
            }
        });
  }
  
  completeCostItems() {
    this.getCostItemsAsArray().forEach(costItem => {
        costItem.quantityAdjustmentMethod = costItem.costType.costAdjustmentMethod;
        costItem.costAdjustmentMethod = costItem.costType.costAdjustmentMethod;
        
        costItem.conversionAdjusted = costItem.calculateAdjustedQuantityFromBase(costItem.conversion);
        
        if (costItem.rate) {
            costItem.unitCost = costItem.rate * costItem.conversionAdjusted;
            costItem.unitCostAdjusted = costItem.calculateAdjustedCostFromBase(costItem.unitCost);
        } else {
            costItem.unitCostAdjusted == costItem.calculateAdjustedCostFromBase(costItem.unitCost);
        }        

    });
  }


    // I think we will need an item code field at some point separate from the "code" field, but for now they are the same
    get itemCode(): string { return this.code;}
    set itemCode(itemCode: string) { this.code = itemCode; }

    public get orderFieldName(): string | undefined {
        return EstimateItem.nameof("order");
    }

    getChildItems(): ViewRec[] {
        return this.childItems;
    }

    get hasChildItems(): boolean {
        return this.childItems != undefined ? this.childItems.length > 0 : false;
    }

    // public get isIncomplete(): boolean {

    //     // EstimateItems can only be incomplete if they live in a Cost Library
    //     if (!(this.estimate && this.estimate.estimateItemsMustBeUnique))
    //         return false;

    //     const noItemCode = this.itemCode === undefined || this.itemCode === null || this.itemCode === "";
    //     //let noKeyWbsType = true;

    //     return noItemCode;
    //     /*
    //     if (! noItemCode) {
    //         if (this.keyWbsItem && !this.keyWbsItem.isUnassignedWbsItem)
    //             noKeyWbsType = false;
    //     }

    //     return noItemCode || noKeyWbsType;
    //     */
    // }


    get typeDisplayName(): string {
        return EstimateItem.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return EstimateItem.serverRoute;
    // }

    get displayCode(): string {
        //let wbsItem = this.keyWbsItem;
        let code = "";

        //if (wbsItem && wbsItem.wbsType)
        //    code += wbsItem.wbsType.wbsItemsHaveCodes ? wbsItem.code : wbsItem.name;

        //if (code.length > 0)
        //    code += ":"; // TODO: get a code separator from preferences

        code += this.itemCode;

        return code;
    }
    /*
    private get keyWbsItem(): WbsItem | undefined {
        if (!this._keyWbsItem) {
            if (this.estimate) {
                let wbsType = this.estimate.getKeyWbsType();
                if (wbsType) {
                    let wbsItem = this.getWbsItemByWbsType(wbsType);
                    if (wbsItem)
                        this._keyWbsItem = wbsItem;
                }
            }
        }

        return this._keyWbsItem;
    }
    */
    //resetKeyWbsItem() {
    //    this._keyWbsItem = undefined;
    //}

    static getWbsItemsByCodeFieldName(): string {
        return EstimateItem.nameof("wbsItemsByCode");
    }

    static getCostItemsByCodeFieldName(): string {
        return EstimateItem.nameof("costItemsByCode");
    }

    static composeCostItemFieldName(costItemOrType: CostItem | CostType, fieldName: string, costCenter?: CostCenter): string {
        let costType: CostType;
        if (costItemOrType instanceof CostItem)
            costType = costItemOrType.costType;
        else 
            costType = costItemOrType;
        
        if (costType) {
            let key = costType.code;

            if (costCenter)
                 key += "@" + costCenter.name;

            return EstimateItem.getCostItemsByCodeFieldName() + "." + key + "." + fieldName;
        }

        return "";
    }

    static composeWbsItemFieldName(wbsItemOrType: WbsItem | WbsType, fieldName: string) {
        let wbsType: WbsType;
        if (wbsItemOrType["wbsType"])// instanceof WbsItem)
            wbsType = wbsItemOrType["wbsType"];
        else 
            wbsType = wbsItemOrType as WbsType;
        
     
        if (wbsType) {
            let key = wbsType.code;

            if (wbsType.wbsHierarchy)
                key += "#" + wbsType.wbsHierarchy.code;
            
            return EstimateItem.getWbsItemsByCodeFieldName() + "." + key + "." + fieldName;
        }
        return "";
    }

    // costItems on an estimateItem are not stored in a repository, because
    // we need to be able to use field path notation e.g "costItems.Labor.total" where "Labor" is a costType code
    /*
    public enumerateCostItems(enumerator: (ci: CostItem) => void): void {
        for (let propCostType in this.costItemsByCode) {
            let costItem = this.costItemsByCode[propCostType];
            if (costItem)
                enumerator(costItem);
        }
    }
    */

    // wbsItemsByCode on an estimateItem are not store in a repository, because
    // we need to be able to use field path notation e.g "wbsItemsByCode.MinorSection.name" where "MinorSection" is a wbsType code
    /*
    public enumerateWbsItems(enumerator: (wi: WbsItem) => void): void {
        for (let propWbsTypeCode in this.wbsItemsByCode) {
            let wbsItem = this.wbsItemsByCode[propWbsTypeCode];
            if (wbsItem)
                enumerator(wbsItem);
        }
    }
    */

    // wbsItemsByCode on the estimateItem are not stored in a repository, so we have this available
    // if you need all the wbsItems.  There is an enumerator function as well.
    public getWbsItemsAsArray(): Array<WbsItem> {
        let array: Array<WbsItem> = [];
        for (let propNameId in this.wbsItemsByCode) {
            let wbsItem = this.wbsItemsByCode[propNameId];
            array.push(wbsItem);
        }

        return array;
    }

    // public getWbsItemByWbsType(wbsType: WbsType): WbsItem | undefined {
    //     for (let propWbsType in this.wbsItemsByCode) {
    //         let wbsItem = this.wbsItemsByCode[propWbsType] as WbsItem;
    //         if (wbsItem) {
    //             if (wbsItem.wbsTypeId == wbsType.id)
    //                 return wbsItem;
    //         }
    //     }

    //     return undefined;
    // }

    // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
    //     let dateText = new Date().toISOString();
    //     dateText = dateText.replace("T", " ");
    //     dateText = dateText.substr(0, dateText.indexOf("."));

    //     let description = "(new estimate item - " + dateText + ")"; // TODO: nomenclature
    //     return { fieldName: EstimateItem.nameof("description"), value: description };
    // }

    // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
    // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
    // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
    // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
    // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.  
    // public idChanged(idOriginal: string, idNew: string) {
    //     //let idOriginal = this.id;
    //     if (idNew != idOriginal) {
    //         if (this.estimate) {
    //             if (idOriginal)
    //                 this.estimate.estimateItems.removeById(idOriginal);
    //             const costItems = this.getCostItemsAsArray();
    //             costItems.forEach(costItem => {
    //                 if (costItem.itemId == idOriginal)
    //                     costItem.itemId = idNew;
    //             });

    //             this.id = idNew;

    //             if (idNew)
    //                 this.estimate.estimateItems.add(this);

    //         }
    //     }
    // }

    // items may or may not have uniqueness rules
    // uniqueCollisionOnFieldChange(fieldName: string, value: any): boolean {
    //     if ( ! this.estimate)
    //         return false;

    //     if (!this.estimate.estimateItemsMustBeUnique)
    //         return false;

    //     let collision = false;

    //     let isDefaultWbsItemField = false;
    //     let isItemCodeField = fieldName == EstimateItem.nameof("itemCode");
    //     let keyWbsType = this.estimate.getKeyWbsType();

    //     if (keyWbsType) {
    //         const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
    //         const defaultWbsItemField = wbsItemsDot + keyWbsType.code;
    //         isDefaultWbsItemField = fieldName === defaultWbsItemField;
    //     }

    //     if (!(isItemCodeField || isDefaultWbsItemField))
    //         return false;

    //     let itemCode = this.itemCode;
    //     if (isItemCodeField) {
    //         // no change made?
    //         if (itemCode == value)
    //             return false;

    //         itemCode = value;
    //     }

    //     let wbsItem = this.getFieldValue(fieldName) as WbsItem;
    //     if (isDefaultWbsItemField) {
    //         // no change made?
    //         if (wbsItem == value)
    //             return false;

    //         wbsItem = value;
    //     }

 
    //     let test = (estimateItem: EstimateItem): boolean => {
    //         if (estimateItem.id == this.id)
    //             return false;

    //         if (estimateItem.itemCode !== itemCode)
    //             return false;

    //         let wbsItemTest = estimateItem.getFieldValue(fieldName) as WbsItem;

    //         if (wbsItem.id !== wbsItemTest.id)
    //             return false;

    //         return true;
    //     }

    //     let allEstimateItems = this.estimate.estimateItems.getAll();
    //     collision = allEstimateItems.any(test);

    //     return collision;

    // }

    //private getCostTypeFieldName(costType: CostType, costItemFieldName): string {
    //    const costItemsPropName = EstimateItem.getCostItemsFieldName();
    //    const name = costItemsPropName + "." + costType.code + "." + costItemFieldName;

    //    return name;
    //}

    // NOTE: undefined return means the fieldName is not a correct path to a wbsItem
    // whereas a null "wbsItem" member means it is a ref to a wbsItem but no
    // such wbsItem exists on the estimateItem
    public getWbsItemAndFieldName(fieldName: string): WbsItemAndFieldName | undefined {
        const wbsItemsPropName = EstimateItem.getWbsItemsByCodeFieldName();

        let parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] != wbsItemsPropName)
            return undefined;

        let wbsItem: WbsItem | undefined = undefined;
        if (this.wbsItemsByCode)
            wbsItem = this.wbsItemsByCode[parts[1]];

        return new WbsItemAndFieldName(wbsItem, parts[2]);
    }

    // break down a field name into the CostItem and its subfield
    public getCostItemAndFieldName(fieldName: string): CostItemAndFieldName | undefined {
        const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

        let parts = fieldName.split(".");

        if (parts.length < 3)
            return undefined;

        if (parts[0] != costItemsPropName)
            return undefined;

        let costItem: CostItem | undefined = undefined;
        if (this.costItemsByCode)
            costItem = this.costItemsByCode[parts[1]];

        return new CostItemAndFieldName(costItem, parts[2]);
    }

    // break down a field name into the CostItem and CostType

    public getCostItemAndTypeFromFieldName(fieldName: string): CostItemAndCostType | undefined {
        const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

        let parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        if (parts[0] != costItemsPropName)
            return undefined;

        if (this.estimate == undefined)
            return undefined;

        let costTypeCode = parts[1];
        let costType = this.estimate.getCostTypeByCode(costTypeCode);
        let costItem: CostItem | undefined = undefined;
        //if (costType != undefined)
            costItem = this.costItemsByCode[costTypeCode] as CostItem;

        return new CostItemAndCostType(costType, costItem);
    }


    // protected getCostTypeAndFieldName(fieldName: string): CostTypeAndFieldName | undefined {
    //     const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

    //     if (!fieldName.startsWith(costItemsPropName))
    //         return undefined;

    //     let parts = fieldName.split(".");

    //     if (parts.length < 3)
    //         return undefined;

    //     if (parts[0] != costItemsPropName)
    //         return undefined;

    //     let costType: CostType | undefined = undefined;
    //     if (this.estimate) {
    //         let costTypeCode = parts[1];
    //         costType = this.estimate.getCostTypeByCode(costTypeCode);
    //     }

    //     return new CostTypeAndFieldName(costType, parts.length < 3 ? "" : parts[2]);
    // }

    // create a costItem that will be a child of this estimateItem
    public createCostItem(costType: CostType | undefined): CostItem | undefined {
        if (costType == undefined || this.estimate == undefined)
            return undefined;

        //let isGroupRow = this.groupType != ViewRecGroupType.None;
        let isGroupRow = this instanceof EstimateItemGroupRow;
        let id = isGroupRow ? "" : this.estimate.getNewRecordId(true);

        let costItem = new CostItem(this.estimateId, id);

        // wire up
        costItem.estimate = this.estimate;
        costItem.estimateId = this.estimate.id;

        costType.costItems.add(costItem);
        costItem.costTypeId = costType.id;
        costItem.costType = costType;

        costItem.estimateItem = this;
        costItem.itemId = this.id;

        this.costItemsByCode[costItem.costType.code] = costItem;

        // back in SQL twine, costItems were their own record
        //if (!isGroupRow)
        //    this.estimate.newRecordCreated(costItem);

        return costItem;
    }

    // public attachCostItem(costItem: CostItem): boolean {
    //     if (this.estimate == undefined)
    //         return false;

    //     if (costItem.costType == undefined)
    //         return false;

    //     let costType = costItem.costType;

    //     // wire up
    //     costItem.estimate = this.estimate;
    //     costItem.estimateId = this.estimate.id;

    //     costType.costItems.add(costItem);
    //     costItem.costTypeId = costType.id;

    //     costItem.estimateItem = this;
    //     costItem.itemId = this.id;

    //     if (!this.costItemsByCode)
    //         this.costItemsByCode = {};

    //     let key = costType.code;
    //     //if (costItem.costCenter)
    //     //    key += "/" + costItem.costCenter.code;

    //     this.costItemsByCode[key] = costItem;
        
    //     return true;
    // }

    // public attachWbsItem(wbsItem: WbsItem): boolean {
    //     if (this.estimate == undefined)
    //         return false;

    //     if (wbsItem.wbsType == undefined)
    //         return false;

    //     let wbsType = wbsItem.wbsType;

    //     // wire up
    //     //wbsItem["estimate"] = this.estimate; // TODO ugly, maybe fix
    //     wbsItem.estimate = this.estimate; 
    //     wbsItem.estimateId = this.estimate.id;

    //     wbsType.wbsItems.add(wbsItem);
    //     wbsItem.wbsTypeId = wbsType.id;

    //     if (!this.wbsItemsByCode)
    //         this.wbsItemsByCode = {};

    //     let key = wbsType.code;

    //     this.wbsItemsByCode[key] = wbsItem;

    //     return true;
    // }
    

    forceTakeoffQuantityToOne(/*changeMethod: string*/): object {
        let changes = {};
        // force the takeoff qty to 1
        if (true) {//this.estimate != undefined) {
            if (this.takeoffQuantityMultiplier == 0 || this.takeoffQuantityMultiplier == undefined) {
                this.takeoffQuantityMultiplier = 1;
                // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
                // server, so we have to tell the server we did this
                //this.estimate.fieldWasChanged(this, EstimateItem.nameof("takeoffQuantityMultiplier"), changeMethod);
                changes[EstimateItem.nameof("takeoffQuantityMultiplier")] = this.takeoffQuantityMultiplier;
            }

            this.takeoffQuantityAdjusted = 1;
            this.takeoffQuantity = this.takeoffQuantityAdjusted / this.takeoffQuantityMultiplier;
            // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
            // server, so we have to tell the server we did this
            //this.estimate.fieldWasChanged(this, EstimateItem.nameof("takeoffQuantity"), changeMethod);
            changes[EstimateItem.nameof("takeoffQuantity")] = this.takeoffQuantity;
        }

        return changes;
    }


    // most of the actions here are mirrored on the server, we are doing them here so that the client
    // is as presponsive as possible.  There are are also things done here for the user of the spreadsheet
    // that may or may not be handled on the server, so for those things we explicitly send those changes
    // to the server
    recalcOnTotalChange(totalUnitPriceChanged: boolean): object {
        const changeMethod = "Recalculation"; // TODO: nomenclature
        let changes = {};
        
        if (this.estimate == undefined)
            throw "estimate item must be connected to an estimate";
        
        try {
            let costItems = this.getCostItemsAsArray();
            let takeoffQuantityAdjusted = Undefined.toValue(this.takeoffQuantityAdjusted, 0);

            // these fields are pain in the neck because we need to distribute changes to
            // all the costItems  
            const isUnitPrice = totalUnitPriceChanged;
            let totalsAbs = 0;
            let defaultCostItem: CostItem | undefined;
            let total = 0;

            // gather up the sum of totals for all the cost items
            costItems.forEach(costItem => {

                total = Undefined.toValue(costItem.total, 0);

                // find the default CostItem
                if (costItem.costType != undefined && costItem.costType.isDefaultType) {
                    defaultCostItem = costItem;
                }

                totalsAbs += Math.abs(total);
            });

            let grand = Undefined.toValue(isUnitPrice ? this.totalUnitCost : this.total, 0);

            if (isUnitPrice)
                grand *= takeoffQuantityAdjusted;

            // special case if takeoff qty is 0 and the user entered a non-zero total or totalunitprice
            if (grand !== 0 && takeoffQuantityAdjusted === 0) {

                let result = this.forceTakeoffQuantityToOne(/*changeMethod*/);

                if (result)
                    changes = { ...changes, ...result };

                takeoffQuantityAdjusted = this.takeoffQuantityAdjusted;
            }

            // if we had no totals on the cost items, we put all the new total into the default item.
            if (totalsAbs == 0) {
                let defaultChange = undefined;
                // If we did not find the default cost item on this estimateItem, we need to make one
                if (defaultCostItem == undefined) {
                    defaultCostItem = this.createCostItem(this.estimate.getDefaultCostType());
                    defaultChange = defaultCostItem.toDto();
                    costItems = this.getCostItemsAsArray();
                }

                if (defaultCostItem != undefined) {
                    defaultCostItem.total = grand;
                    defaultCostItem.totalAdjusted = grand;                    
                    // for the moment this is an action we do for the user but is not part of the DataAccess behaviour on the
                    // server, so we have to tell the server we did this
                    //this.estimate.fieldWasChanged(defaultCostItem, CostItem.nameof("total"), changeMethod);
                    if (defaultChange)
                        defaultChange[CostItem.nameof("total")] = defaultCostItem.total;
                }

                if (defaultChange)
                    EstimateItem.addCostChangesToChanges(changes, defaultCostItem, defaultChange);
            } else {
                // OK, we have some costs in the the costs items, so we can do a weighted distribution
                costItems.forEach(costItem => {
                    let wasNonNumber = false;

                    total = costItem.total;
                    if (total == undefined) {
                        wasNonNumber = true;
                        total = 0;
                    }

                    let factor = total / totalsAbs;
                    let newTotal = factor * grand;

                    // don't bother setting an undefined to zero here
                    if (!(newTotal === 0 && wasNonNumber)) {
                        if (costItem.total != newTotal) {
                            costItem.total = newTotal;
                            costItem.totalAdjusted = newTotal;
                            
                            EstimateItem.addCostChangesToChanges(changes, costItem, { total: costItem.total });
                        }
                    }
                });
            }

            // now fix up all the unitcosts on the costitems
            costItems.forEach(costItem => {
                let unitPrice = costItem.unitCost;
                let total = costItem.total;
                let unitPriceAdjusted = costItem.unitCostAdjusted;
                let totalAdjusted = costItem.totalAdjusted;
                const wasNonNumber = (!unitPrice && unitPrice !== 0);
                const wasNonNumberAdjusted = (!unitPriceAdjusted && unitPriceAdjusted !== 0);

                if (takeoffQuantityAdjusted) {
                    unitPrice = total / takeoffQuantityAdjusted;
                    unitPriceAdjusted = totalAdjusted / takeoffQuantityAdjusted;
                }
                else {
                    unitPrice = 0;
                    unitPriceAdjusted = 0;
                }

                if (!(unitPrice === 0 && wasNonNumber)) {
                    if (costItem.unitCost != unitPrice) {
                        costItem.unitCost = unitPrice;
                        EstimateItem.addCostChangesToChanges(changes, costItem, { unitCost: costItem.unitCost });
                    }
                }
                if (!(unitPriceAdjusted === 0 && wasNonNumberAdjusted)) {
                    if (costItem.unitCostAdjusted != unitPriceAdjusted) {
                        costItem.unitCostAdjusted = unitPriceAdjusted;
                        EstimateItem.addCostChangesToChanges(changes, costItem, { unitCostAdjusted: costItem.unitCostAdjusted });
                    }
                }

            });
        } catch (error) {
            alert("recalcOnTotalChange");
            console.log("recalcOnTotalChange: " + JSON.stringify(error));
        }

        return changes;
    }

    public grandTotalChanged(delta: number): void {
        /* TODO: someday        
        let wbsItems = this.getWbsItemsAsArray();
        wbsItems.forEach(wbsItem => {
            let oldValue = Undefined.toZero(wbsItem.total);

            wbsItem.total = oldValue + delta;
            wbsItem.recalcOnFieldChange(FieldPath.nameof<WbsItem>("total"), oldValue, wbsItem.total); //, wbsItem.total - delta, wbsItem.total);
        });
        */
    }

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): object {
        return EstimateItem.recalcOnFieldChange(this, fieldNameChanged, oldValue, newValue)
    }
    
    private static addCostChangesToChanges(changes: object, costItem: CostItem, costItemChanges: object) {
        try {
        
            if (costItemChanges && costItem) {
                if (!changes[EstimateItem.nameof("costs")])
                    changes[EstimateItem.nameof("costs")] = {};
            
                if (!changes[EstimateItem.nameof("costs")][costItem.costType.code])
                    changes[EstimateItem.nameof("costs")][costItem.costType.code] = {};
            
                changes[EstimateItem.nameof("costs")][costItem.costType.code] = costItemChanges;
            }
        } catch (error) {
            alert("addCostChangesToChanges");
            console.log("addCostChangesToChanges: " + JSON.stringify(error));
        }
    }  

    private static isForceQuantityCostFieldName(fieldName: string): boolean {
        return fieldName == CostItem.nameof("quantity") || fieldName == CostItem.nameof("quantityAdjusted") ||
            fieldName == CostItem.nameof("total") || fieldName == CostItem.nameof("totalAdjusted");
    }

    // The change has already been applied to the record, we just pass in the field that was changed.  As far as I can 
    // see, this is sufficent (and much easier).  If we discover at some point that we need to 
    // pass in an oldValue and newValue, then we will have to rework this
    public static recalcOnFieldChange(estimateItem: EstimateItem, fieldNameChanged: string, oldValueUnused: any, newValueUnused: any): object {
        const isGroupRow = estimateItem instanceof EstimateItemGroupRow;
        let recalcGrandTotal = true;
        let changes = {};
        try {
            // lets see if it is a costItem field 
            let cifn = estimateItem.getCostItemAndFieldName(fieldNameChanged);
            if (cifn) {
                let costItem = cifn.costItem;
                if (costItem) {
                    if (estimateItem.takeoffQuantityAdjusted == 0 && EstimateItem.isForceQuantityCostFieldName(cifn.fieldName)) {
                        let result = estimateItem.forceTakeoffQuantityToOne();
                        if (result)
                            changes = { ...changes, ...result };
                    }
                
                    let result = costItem.recalcFromParentOnFieldChange(estimateItem, cifn.fieldName, "Recalculation", isGroupRow); // TODO: changemethod
                    EstimateItem.addCostChangesToChanges(changes, costItem, result);
                }
            } else {
                // we have a non-costitem field
                let takeoffQuantity = Undefined.toValue(estimateItem.takeoffQuantity, 0);
                let takeoffQuantityAdjusted = Undefined.toValue(estimateItem.takeoffQuantityAdjusted, 0);
                let takeoffQuantityMultiplier = Undefined.toValue(estimateItem.takeoffQuantityMultiplier, 1);
                const costItems = estimateItem.getCostItemsAsArray();

                switch (fieldNameChanged) {
                    case EstimateItem.nameof("takeoffQuantity"): {
                        if (estimateItem.takeoffQuantityAdjusted != takeoffQuantity * takeoffQuantityMultiplier) {
                            estimateItem.takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
                            changes[EstimateItem.nameof("takeoffQuantityAdjusted")] = estimateItem.takeoffQuantityAdjusted;
                        }

                        costItems.forEach(costItem => {
                            let result = costItem.recalcFromTakeoffQuantity(estimateItem.takeoffQuantityAdjusted, isGroupRow);
                            EstimateItem.addCostChangesToChanges(changes, costItem, result);
                        });
                        break;
                    }

                    case EstimateItem.nameof("takeoffQuantityAdjusted"): {
                        if (takeoffQuantityMultiplier && estimateItem.takeoffQuantity != takeoffQuantityAdjusted / takeoffQuantityMultiplier) {
                            estimateItem.takeoffQuantity = takeoffQuantityAdjusted / takeoffQuantityMultiplier;
                            changes[EstimateItem.nameof("takeoffQuantity")] = estimateItem.takeoffQuantity;
                        }

                        costItems.forEach(costItem => {
                            let result = costItem.recalcFromTakeoffQuantity(takeoffQuantityAdjusted, isGroupRow);
                            EstimateItem.addCostChangesToChanges(changes, costItem, result);
                        });
                        break;
                    }

                    case EstimateItem.nameof("takeoffQuantityMultiplier"): {
                        if (estimateItem.takeoffQuantityAdjusted != takeoffQuantity * takeoffQuantityMultiplier) {
                            estimateItem.takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
                            changes[EstimateItem.nameof("takeoffQuantityAdjusted")] = estimateItem.takeoffQuantityAdjusted;
                        }

                        costItems.forEach(costItem => {
                            let result = costItem.recalcFromTakeoffQuantity(estimateItem.takeoffQuantityAdjusted, isGroupRow);
                            EstimateItem.addCostChangesToChanges(changes, costItem, result);
                        });
                        break;
                    }

                    case EstimateItem.nameof("takeoffUnit"): {
                        // TODO automatically convert to the new unit?
                        break;
                    }

                    case EstimateItem.nameof("total"): {
                        // This is a complicated case
                        if (!isGroupRow) {
                            let result = estimateItem.recalcOnTotalChange(false);
                            if (result)
                                changes = { ...changes, ...result };
                        } else {
                            // TODO redistribution across items
                        }
                        break;
                    }

                    case EstimateItem.nameof("totalUnitCost"): {
                        if (!isGroupRow) {
                            let result = estimateItem.recalcOnTotalChange(true);
                            if (result)
                                changes = { ...changes, ...result };
                        }
                        else {
                            // TODO redistribution across items
                        }
                        break;
                    }

                    case EstimateItem.nameof("description"):
                    case EstimateItem.nameof("itemCode"): {
                        recalcGrandTotal = false;
                        break;
                    }

                    default: {
                        // TODO add more fields
                        break;
                    }
                }
            }

            if (recalcGrandTotal) {
                let result = estimateItem.recalcGrandTotalAndUnitCost(true);
                if (result)
                    changes = { ...changes, ...result };
            }

        } catch (error) {
            alert("recalcOnFieldChange");
            console.log("recalcOnFieldChange: " + JSON.stringify(error));
        }

        return changes;
    }
        
    recalcGrandTotalAndUnitCost(updateWbsItems: boolean): object {
        let changes = {};
        let estimateItem = this;
        const costItems = estimateItem.getCostItemsAsArray();
        let totalPre = Undefined.toValue(estimateItem.total, 0);

        let totalUnitCost = 0;
        let total = 0;
        costItems.forEach(costItem => {
            totalUnitCost += Undefined.toValue(costItem.unitCostAdjusted, 0);
            total += Undefined.toValue(costItem.totalAdjusted, 0);
        });

        if (estimateItem.totalUnitCost != totalUnitCost) {
            estimateItem.totalUnitCost = totalUnitCost;
            changes[EstimateItem.nameof("totalUnitCost")] = totalUnitCost;
        }

        if (estimateItem.total != total) {
            estimateItem.total = total;
            changes[EstimateItem.nameof("total")] = total;
        }

        if (updateWbsItems && estimateItem.total != totalPre) {
            estimateItem.grandTotalChanged(estimateItem.total - totalPre);
        }

        return changes;
    }

    
    repairInconsistentCalculations(): void {
        //let breakOnRepairs = true;
        let estimateItem = this;
        //let beforeRepairs = this.cl();
        let total = 0;
        let totalUnitCost = 0;
        Object.values(estimateItem.costItemsByCode).forEach(costItem => {
            total += Undefined.toZero(costItem.totalAdjusted);
            totalUnitCost += Undefined.toZero(costItem.unitCostAdjusted);
        });

        if (estimateItem.total != total) {
            estimateItem.total = total;
        }
        
        if (estimateItem.totalUnitCost != totalUnitCost) {
            estimateItem.totalUnitCost = totalUnitCost;
        }
    }


    // This is a list of all the fields that total on estimateItems.  It gets built the first time
    // it is needed but is then cached as a static property on the class
    get totalingFields(): string[] {

        if (this.estimate)
            return this.estimate.estimateItemTotalsFieldNames;

        return [];
    }

    // copy the basic fields from an EstimateItem to this, but also clone connected cost items
    clone(copyFrom: EstimateItem): void {
        let costItemsFieldName = EstimateItem.getCostItemsByCodeFieldName();
        let wbsItemsFieldName = EstimateItem.getWbsItemsByCodeFieldName();
        let keys = this.defaultObjectKeys();

        Object.keys(copyFrom).forEach(propName => {
            if (propName === costItemsFieldName) {
                let keysCostItem = Object.keys(CostItem.defaultRecord());

                if (this[propName] == undefined)
                    this[propName] = {};

                Object.keys(copyFrom[propName]).forEach(costTypeCode => {
                    let costItemFrom: CostItem = copyFrom[propName][costTypeCode];
                    if (costItemFrom) {
                        let costItemTo: CostItem | undefined = this[propName][costTypeCode];
                        if (costItemTo == undefined) {
                            costItemTo = this.createCostItem(costItemFrom.costType);

                            this[propName][costTypeCode] = costItemTo;
                        }

                        if (costItemTo) {
                            for (let costPropName of keysCostItem) {
                                costItemTo[costPropName] = costItemFrom[costPropName];
                            }
                        }
                    }
                });
            } else if (propName === wbsItemsFieldName) {
                //let keysWbsItem = Object.keys(WbsItem.defaultRecord());

                if (this[propName] == undefined)
                    this[propName] = {};

                // WbsItems are by reference, so we don't clone a copy
                for (let tag in copyFrom[propName]) {
                    let wbsItemFrom: WbsItem = copyFrom[propName][tag];
                    this.wbsItems.add(wbsItemFrom);
                }
            } else if (keys.indexOf(propName) >= 0) {
                this[propName] = copyFrom[propName];
            }
        });
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        let allowed = true;

        // DVRBCB

        // if (! super.fieldChangeAllowed(fieldName))
        //     return false;

        // if (this.estimate == undefined)
        //     return false;

        let cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            if (cifn.costItem)
                allowed = cifn.costItem.fieldChangeAllowed(cifn.fieldName);
        }

        return allowed;
    }

    // Is this the kind of field on a record that we want to always sort to the bottom because it is unassigned/empty/0?  
    // An example is a typical WbsType, that has a "(none)" wbsItem.  Any EstimateItem attached to the (none) wbsItem 
    // should sort to the bottom of the view
    isUnassignedField(fieldName: string): boolean {
        let wifn = this.getWbsItemAndFieldName(fieldName);

        if (wifn &&
            (!wifn.wbsItem || wifn.wbsItem.isUnassignedWbsItem) &&
            (wifn.fieldName == FieldPath.nameof<WbsItem>("name") || wifn.fieldName == FieldPath.nameof<WbsItem>("code"))) {
            return true;
        }

        return false;
    }

    public setFieldValue(fieldName: string, value: any): any {
        return EstimateItem.setFieldValueTo(this, fieldName, value);
    }

    // we need a static method that we can bind to the viewrec manager
    public static setFieldValueTo(estimateItem: EstimateItem, fieldName: string, value: any): any {

        // things work more smoothly if the record has real costItem before we set a prop on the costItem.  It would
        // work without it, but the object that was created would not be a true costItem
        let cict = estimateItem.getCostItemAndTypeFromFieldName(fieldName);
        if (cict) {
            if (!cict.costType)
                return undefined;

            if ( !cict.costItem)
                estimateItem.createCostItem(cict.costType);
        }

        return FieldPath.setValueFromPropertyPath(estimateItem, fieldName, value);
    }

    public getFieldValue(fieldName: string): any {
        let value = FieldPath.getValueFromPropertyPath(this, fieldName);

        return value;
    }

    public copyFieldValue(estimateItemFrom: EstimateItem, fieldName: string): any {

        return EstimateItem.copyFieldValueFromTo(this, estimateItemFrom, fieldName);
    }

    // need a static version of this for view generation handling of copying WBS values. handy for Paste cell too
    public static copyFieldValueFromTo(estimateItemTo: EstimateItem, estimateItemFrom: EstimateItem, fieldName: string): any {
        
        // when copying estItems's wbsItem fields, since wbsItem's are by ref, we just copy the ref, not the field
        const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
        if (fieldName.startsWith(wbsItemsDot)) {
            const parts = fieldName.split(".");
            fieldName = wbsItemsDot + parts[1];
        }

        const value = FieldPath.getValueFromPropertyPath(estimateItemFrom, fieldName);
        if (typeof value == "undefined")
            return value;

        return estimateItemTo.setFieldValue(fieldName, value);
    }
    
    public static orderOverride (dataItem: EstimateItem, fieldName: string, value: any): number {
        let cmp = 0; 
        if (fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode") + ".")) {
            let parts = fieldName.split(".");
            let wbsItem = dataItem.wbsItemsByCode[parts[1]];
            if ( ! wbsItem || wbsItem.isUnassignedWbsItem)
                cmp = 1; // send unassigned items to bottom
        }

    return cmp;
    }  
  
    public fieldChangeRequiresRecalc(fieldName: string): boolean {

        if (fieldName == EstimateItem.nameof("description") || fieldName == EstimateItem.nameof("itemCode"))
            return false;

        return true;
    }

    // static version of the above
    public static fieldChangeRequiresRecalc(entityTo: EstimatingEntity, fieldName: string): boolean {

        if (fieldName == EstimateItem.nameof("description") || fieldName == EstimateItem.nameof("itemCode"))
            return false;

        return true;
    }

    // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    // getTypeFieldInfos(): FieldInfo[] {
    //     // there is a cached verions of this on the estimate
    //     if (this.estimate)
    //         return this.estimate.estimateItemFieldInfos;

    //     return EstimateFieldsLoader.getDefaultTemplateFields(this.typeId);

    // }

    // // is the given field on this item in the incomplete state
    // isFieldIncomplete(fieldName: string): boolean {
    //     if (fieldName === EstimateItem.nameof("itemCode")) {
    //         if (this.isIncomplete) {
    //             if (!this.itemCode)
    //                 return true;
    //         }
    //     } //else if (this.estimate && fieldName == this.estimate.keyWbsTypeFieldName) {
    //     //    if (this.isIncomplete) {
    //     //        if (!this.keyWbsItem || this.keyWbsItem.isUnassignedWbsItem)
    //     //            return true;
    //     //    }
    //     //}

    //     return false;
    // }

    private addCostItemByCode(costItem: CostItem) {
        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        costItem.estimateItem = this;
        if (costItem.costType)
            this.costItemsByCode[costItem.costType.code] = costItem;
    }

    public removeCostItemByCode(costItem: CostItem) {
        if (costItem.costType != undefined) {
            let code = costItem.costType.code;
            if (code) {
                if (costItem.estimateItem != undefined &&
                    costItem.estimateItem.costItemsByCode[code] != undefined) {
                    delete costItem.estimateItem.costItemsByCode[code];
                }
            }
        }
    }

    private addWbsItemByCode(wbsItem: WbsItem) {
        if ( ! wbsItem.recalcOnFieldChange) {
            let breakpoint = 1;    
        }
        
        if (!this.wbsItemsByCode)
            this.wbsItemsByCode = {};

        if (wbsItem.wbsType && wbsItem.wbsType.code)
            this.wbsItemsByCode[wbsItem.wbsType.code] = wbsItem;
    }

    public removeWbsItemByCode(wbsItem: WbsItem) {
        if (wbsItem.wbsType != undefined) {
            let code = wbsItem.wbsType.code;
            if (code && this.wbsItemsByCode && this.wbsItemsByCode[code]) {
                if (wbsItem.isUnassignedWbsItem)
                    delete this.wbsItemsByCode[code]; // don't really expect this to happen
                else
                    this.wbsItemsByCode[code] = wbsItem.wbsType.unassignedWbsItem;
            }
        }
    }

    // assignWbsItem(wbsItem: WbsItem) {
    //     if (this.estimate && wbsItem && wbsItem.wbsType) {
    //         let oldWbsItem = this.getWbsItemByWbsType(wbsItem.wbsType);
    //         let newWbsItem = this.estimate.wbsItems.getById(wbsItem.id);
    //         if (oldWbsItem && oldWbsItem.id) {
    //             //OTM const oldWbsLink: WbsLink = new WbsLink(this.estimate.id, this.id, oldWbsItem.id);
    //             //OTM if (oldWbsLink.wbsId) {
    //             //OTM     //TODO: Delete this link
    //             //OTM }
    //         }

    //         if (newWbsItem && newWbsItem.id) {
    //             //OTM const newWbsLink: WbsLink = new WbsLink(this.estimate.id, this.id, newWbsItem.id);
    //             //OTM if (newWbsLink.wbsId) {
    //             //OTM this.estimate.addItemToDbEstimate.addNewItem(newWbsLink);
    //             //}
    //         }

    //         if (oldWbsItem)
    //             this.wbsItems.removeById(oldWbsItem.id);

    //         // TODO: decide what to do on failure of above
    //         if (newWbsItem)
    //             this.wbsItems.add(newWbsItem);
    //     }
    // }

    // this is the equivalent of IsLaborItem(), IsMaterialItem(), etc, but called with cost type code arg 
    // public itemIsOfCostType(costTypeOrCode: string | CostType): boolean {

    //     if (this.costItemsByCode == undefined)
    //         return false;

    //     let code = "";
    //     if (costTypeOrCode instanceof CostType) {
    //         let costType = costTypeOrCode as CostType;
    //         code = costType.code;
    //     } else if (typeof costTypeOrCode == "string") {
    //         code = costTypeOrCode;
    //     }

    //     if (code === undefined || code === "")
    //         return false;

    //     let costItem: CostItem = this.costItemsByCode[code]; 
    //     if (costItem == undefined || !(costItem instanceof CostItem))
    //         return false;

    //     // it is not really enough that the costItem exists, it needs to have the minimum set of fields filled in.
    //     return costItem.isCostItemFilledIn();
    // }

    // This is for field choosers
    public static categorizeEstimateItemFields(fields: FieldInfo[], costTypes: { code: string, name: string, iconName: string }[]): DisplayCategory[] {
        //const frequentLabel = "Frequent Fields"; // TODO: localize
        //const frequentIcon = "ticons ticons-favorite"; 
        const wbsLabel = "Work Breakdown Structures"; // TODO: localize
        let displayCategories: DisplayCategory[] = [];
        let category: DisplayCategory;
        let match: string;
        let members: FieldInfo[];
    

        // the item-level  fields, like takeoffQuantity, description, etc.  but leave out
        // any id fields. 
        members = fields.filter(f => FieldPath.getObjectPathLength(f.fieldName) == 1 && !(f.fieldName == "id" || f.fieldName.endsWith("Id")));
        
        // The Takeoff order field is user-addable field in WinEst, and it is helpful for the user at times.
        // but for now I will make it a dev mode only field, since I suspect Mala will not like it
        if (environment.production) {
            let orderField = members.firstOrDefault(f => f.fieldName == EstimateItem.nameof("order"));
            if (orderField) {
                members.remove(orderField);
            }
        }

        members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
        // no category name will result in a flat list with no header
        category = new DisplayCategory("", "", members);
        displayCategories.push(category);
    
        // this is just a future plan
      /*
        let frequentFieldNames = ["description", "takeoffQuantity"];// TODO: get these from settings someday
        members = fields.filter(f => frequentFieldNames.indexOf(f.fieldName) >= 0);
        category = new DisplayCategory(frequentLabel, frequentIcon, members);
        displayCategories.push(category);
      */
      
        // all the wbs name and code fields
        match = FieldPath.makeObjectPath("wbsItemsByCode", "");
        members = fields.filter(f => f.fieldName.startsWith(match) && (f.fieldName.endsWith(".name") || f.fieldName.endsWith(".code")));

        members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

        category = new DisplayCategory(wbsLabel, 'ticons ticons-wbs_type', members);
        displayCategories.push(category);


        // the cost type fields, one secion per type
        const costItemFieldName = EstimateItem.nameof("costItemsByCode");
        const costIsPopulatedFieldName = CostItem.nameof("isCostItemPopulated");

        if (costTypes) {
            costTypes.forEach(ct => {
                match = FieldPath.makeObjectPath(costItemFieldName, ct.code, "");
                members = fields.filter(f => f.fieldName.startsWith(match));
 
                // for now I will make costIsPopulatedFieldName a dev mode only field 
                if (environment.production) {
                    let populated = members.firstOrDefault(f => f.fieldName.indexOf(costIsPopulatedFieldName) >= 0);
                    if (populated) {
                        members.remove(populated);
                    }
                }

                members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
                category = new DisplayCategory(ct.name, "ticons ticons-" + ct.iconName, members);

                displayCategories.push(category);
            });
        }
        
        displayCategories.forEach(dc => {
            dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
            dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
        });

        return displayCategories;
    }

}

export class CostHistoryItem {
    percentage: number;
    amount: number;
    recommendation: number;
}

export class CostItemAndFieldName {
    costItem: CostItem | undefined;
    fieldName: string;

    constructor(costItem: CostItem | undefined, fieldName: string) {
        this.costItem = costItem;
        this.fieldName = fieldName;
    }
}

export class CostTypeAndFieldName {
    costType: CostType | undefined;
    fieldName: string;

    constructor(costType: CostType | undefined, fieldName: string) {
        this.costType = costType;
        this.fieldName = fieldName;
    }
}

export class CostItemAndCostType {
    costItem: CostItem | undefined;
    costType: CostType | undefined;

    constructor(costType: CostType | undefined, costItem: CostItem | undefined) {
        this.costItem = costItem;
        this.costType = costType;
    }
}

export class WbsItemAndFieldName {
    wbsItem: WbsItem | undefined;
    fieldName: string;

    constructor(wbsItem: WbsItem | undefined, fieldName: string) {
        this.wbsItem = wbsItem;
        this.fieldName = fieldName;
    }
}

export class CostHistory {
    items: { [key: string]: CostHistoryItem };
}

// This is a GroupRow version of an estimateitem whereby the takeofffQty and unit are acquired from elsewhere (wbsitems, sort-specific qtys etc.)
export class EstimateItemGroupRow extends EstimateItem implements EstimatingGroupEntity {
    private _takeoffQuantity: number;
    private _takeoffUnit: string;



    level: number;
    sorts: ViewSortInfo[];
    groupType: ViewRecGroupType;

    constructor(estimateOrEstimateId: string | Estimate, id: string) {
        super(estimateOrEstimateId, id);
        this._takeoffQuantity = 0;
        this._takeoffUnit = "";
    }

    static factory(params: any, template: object): EstimateItemGroupRow {
      let estimate = params as Estimate;
      // TODO: this is temp code
      let rand = Math.random()
      let dataItem = new EstimateItemGroupRow(estimate, "@" + rand);
        if (template) {
            let estimateItemTemplate = template as EstimateItem;

            // copy WbsItem refs
            dataItem.wbsItemsByCode = {};
            Object.keys(estimateItemTemplate.wbsItemsByCode).forEach(key => {
                dataItem.wbsItemsByCode[key] = estimateItemTemplate[key];
            });
          
      }
      return dataItem;
    }

    addSubtractCopyNumbers(fromRec: EstimateItem, fieldNames: Array<string>, mode: number, createProps: boolean): void {

        for (let propName of fieldNames) {
            let fromValue = fromRec.getFieldValue(propName);
            let fromType = typeof fromValue;
            let isFromNumber = (fromType === "number");

            if (!isFromNumber && fromType === "undefined") {
                fromValue = 0;
                isFromNumber = true;
            }

            if (isFromNumber) {
                let toVal = this.getFieldValue(propName);

                if (typeof (toVal) !== "number") {
                    if (!createProps)
                        continue;

                    this.setFieldValue(propName, 0);
                    toVal = 0;
                }

                switch (mode) {
                    case 1:
                        toVal = toVal + fromValue;
                        break;
                    case -1:
                        toVal = toVal - fromValue;
                        break;
                    case 0:
                        toVal = fromValue;
                        break;
                }

                this.setFieldValue(propName, toVal);
            }
        }
    }

    zeroOutTotals(): void {

        let fieldNames = this.totalingFields;

        for (let propName of fieldNames) {
            let value = this.getFieldValue(propName);

            if (typeof (value) == "number")
                this.setFieldValue(propName, 0);
        }
    }

    addToTotals(fromRec: EstimateItem, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, 1, createProps);
    }

    subtractFromTotals(fromRec: EstimateItem, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, -1, createProps);
    }

    copyTotals(fromRec: EstimateItem, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, 0, createProps);
    }



    public fieldChangeAllowed(fieldName: string): boolean {
        let allowed = true;

        // DVRBCB
        // if (! super.fieldChangeAllowed(fieldName))
        //     return false;

        // if (this.estimate == undefined)
        //     return false;

        //let isGroupRow = this.groupType !== ViewRecGroupType.None;
        let isGroupRow = this instanceof EstimateItemGroupRow;

        if (isGroupRow) {
            // basic rule - cannot edit grandtotal
            allowed = (this.groupType !== ViewRecGroupType.GrandTotal);

            // TODO: expand this with rules that look at fieldName to decide if appropriate to edit.

        } 

        return allowed;
    }


    private getSortWbsItem(): WbsItem | undefined {
        if (this.sorts && this.level < this.sorts.length) {
            let sort = this.sorts[this.level];

            let wifn = this.getWbsItemAndFieldName(sort.fieldName);

            // TODO: sort-specific qty
            if (wifn)
                return wifn.wbsItem;
        }

        return undefined;
    }

    get takeoffQuantity(): number
    {
        let quantity = this._takeoffQuantity;

        if (this.groupType == ViewRecGroupType.GrandTotal) {
            if (this.estimate && this.estimate.info)
                quantity = this.estimate.info.projectSize;
        } else if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {

            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                quantity = wbsItem.quantity;
            }
        }

        return quantity;
    }

    set takeoffQuantity(value: number) {
        if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {
            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                wbsItem.quantity = value;
            }
        }

        this._takeoffQuantity = value;
    }

    get takeoffQuantityAdjusted(): number {
        return this.takeoffQuantity;
    }

    set takeoffQuantityAdjusted(value: number) {
        this.takeoffQuantity = value;
    }

    get takeoffQuantityMultiplier(): number {
        return 1;
    }

    set takeoffQuantityMultiplier(value: number) {
        // TODO do we allow this?
    }

    get takeoffUnit(): string {
        let unit = this._takeoffUnit;

        if (this.groupType == ViewRecGroupType.GrandTotal) {
            if (this.estimate && this.estimate.info)
                unit = this.estimate.info.projectUnit;
        } else if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {

            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                unit = wbsItem.unit;
            }
        }

        return unit;
    }

    set takeoffUnit(value: string) {
        if (this.groupType == ViewRecGroupType.HeadTotal || this.groupType == ViewRecGroupType.TailTotal) {
            let wbsItem = this.getSortWbsItem();

            // TODO: sort-specific qty
            if (wbsItem) {
                wbsItem.unit = value;
            }
        }

        this._takeoffUnit = value;
    }

    totalsComplete(): void {
        EstimateItemGroupRow.totalsComplete(this);
    }

    static totalsComplete(estimateItemGroupRow: EstimateItemGroupRow): void {
        estimateItemGroupRow.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, undefined);
    }

    getFieldValue(fieldName: string): any {
        let viewSortInfo = this.sorts as ViewSortInfo[];

        fieldName = GroupOverrideUtils.getOverrideFieldName(this, fieldName, viewSortInfo); 

        let cifn = this.getCostItemAndFieldName(fieldName);
        if (cifn) {
            let costItem = cifn.costItem;
            if (costItem) {
                let takeoffQuantity = this.takeoffQuantityAdjusted;
                let value = 0;

                if (!takeoffQuantity)
                    takeoffQuantity = 0;

                switch (cifn.fieldName) {

                    case CostItem.nameof("conversion"): {
                        if (takeoffQuantity)
                            value = costItem.quantity / takeoffQuantity;

                        return value;
                    }

                    case CostItem.nameof("unitCost"): {
                        if (takeoffQuantity)
                            value = costItem.total / takeoffQuantity;

                        return value;
                    }

                    default: {
                        // TODO
                        break;
                    }
                }
            }
        }

        let value = FieldPath.getValueFromPropertyPath(this, fieldName);

        return value;
    }
}


