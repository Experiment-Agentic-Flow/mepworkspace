import { EstimatingEntity } from './TwineRec'
//import { Estimate } from './Estimate'
//import { Estimate } from './CostCenterBarrel';
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { FieldInfo, FieldValueRec } from '../field/FieldInfo'
import { EstimateFieldsLoader } from './EstimateFieldsLoader'
import { RepositoryById } from '../util/RepositoryById'
import { TemplateFieldInfo } from '../field/TemplateFieldInfo';
import { TypeId } from './TypeId';

//type CostLibrary = Estimate;

export class CostCenterBase extends EstimatingEntity {
    public name: string;
    public code: string;
}

export class CostCenter extends CostCenterBase implements FieldValueRec {
    static typeId = TypeId.CostCenter;
    static nameof = (name: keyof CostCenter) => name;
    static typeDisplayName = "Cost Center"; // nomenclature
    //static serverRoute = "estimating/estimatecostcenters";
    // Must match that of EstimateCostCenter
    static maxNameLength: number = 50;

    //public costLibrary: CostLibrary;
    //public estimate: Estimate;

    //public costItems: RepositoryById<CostItem>;
    public costItemsByCode: object;
    //public costItems: RepositoryById<CostItem>;

    //constructor(estimateOrEstimateId: string | Estimate, id: string, name: string, code: string) {
    //    super(estimateOrEstimateId, CostCenter.typeId, id);
    constructor(estimateId: string, id: string, name: string, code: string) {
        super(estimateId, CostCenter.typeId, id);

        this.name = name || "";
        this.code = code ? code : name.toIdentifier();
        this.initialize();
    }

    initialize() {
        //if (!this.costItems)
        //    this.costItems = new RepositoryById<CostItem>(ci => this.addCostItem(this, ci), ci => this.removeCostItem(this, ci));

        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        //if (this.order == 0)
        //    this.order = this.id;
    }

//     static promoteJSONRec(record: object, estimateId: string): CostCenter {
//     //static promoteJSONRec(record: object, estimate: Estimate | undefined): CostCenter {
//         let costCenter = record as CostCenter;

//         if (typeof (record["id"]) == "number")
//             record["id"] = record["id"].toString();

//         Object.setPrototypeOf(costCenter, CostCenter.prototype);
// /*OTM
//         if (estimate != undefined) {
//             costCenter.estimate = estimate;
//             costCenter.estimateId = estimate.id;
//         }
// */
//         if (estimateId != undefined) {
//             //costCenter.estimate = estimate;
//             costCenter.estimateId = estimateId;
//         }

//         costCenter.typeId = CostCenter.typeId;
//         //costCenter.groupType = ViewRecGroupType.None;

//         costCenter.initialize();

//         return costCenter;
//     }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): CostCenter {
        let defaultRec = EstimatingEntity.defaultRecord() as unknown as CostCenter;

        Object.setPrototypeOf(defaultRec, CostCenter.prototype);

        defaultRec.id = "";
        defaultRec.estimateId = "";

        defaultRec.name = "";
        defaultRec.code = "";

        defaultRec.order = 0;

        return defaultRec;
    }

    public defaultObjectKeys(): string[] {
        return Object.keys(CostCenter.defaultRecord());
    }

    // return a CostType that is safe for calling JSON.stringify, that has just
    // the basic properties with no object references, privates, getter/setters etc.
    // jsonAble(): CostCenter {
    //     return EstimatingEntity.cloneFromDefaultKeys(this) as CostCenter;
    // }

    /*
    static createBlankItem(estimate: Estimate, parentOpt?: EstimatingEntity): EstimatingEntity {
        const costType = new CostType(estimate, estimate.getNextNewRecordId(), "(new cost type)", "", 0);  // TODO: nomenclature
        estimate.setCostType(costType);
        return costType;
    }
    */
    
    public getAllChildren(typeId: string): CostItem[] {
        let costItems: CostItem[] = [];
        for (let propCostType in this.costItemsByCode) {
            let costItem = this.costItemsByCode[propCostType];
            costItems.push(costItem);
        }

        return costItems;
    }
    

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    // public get isIncomplete(): boolean {
    //     const noCode = this.code === undefined || this.code === null || this.code === "";

    //     return noCode;
    // }

    get typeDisplayName(): string {
        return CostCenter.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return CostCenter.serverRoute;
    // }
    /*
    private addCostItem(costCenter: CostCenter, costItem: CostItem): void {
        costItem.costCenter = costCenter;
        costItem.costCenterId = costCenter.id;
        costItem.estimate = costCenter.estimate;
        costItem.estimateId = costCenter.estimate.id;
    }
    */
    /*
    public removeCostItem(costCenter: CostCenter, costItem: CostItem): void {
        if (costItem && costCenter && costCenter.code) {
            if (costCenter.costItemsByCode[costCenter.code])
                delete (costCenter.costItemsByCode[costCenter.code]);
        }
    }
    */
    // costItems on a costCenter are not stored in a repository, because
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
    // create a costItem that will be a child of this costCenter
    /*
    public createCostItem(costType: CostType | undefined): CostItem | undefined {
        if (costType == undefined || this.estimate == undefined)
            return undefined;

        let id = this.estimate.getNextNewRecordId();

        let costItem = new CostItem(this.estimateId, id);

        // wire up
        costItem.estimate = this.estimate;
        costItem.estimateId = this.estimate.id;

        costItem.costCenter = this;
        costItem.costCenterId = this.id;

        if (!this.costItemsByCode)
            this.costItemsByCode = {};

        this.addCostItem(this, costItem);

        this.estimate.newRecordCreated(costItem);

        return costItem;
    }

    addCostItem(costCenter: CostCenter, costItem: CostItem) {

        if (!costCenter.costItemsByCode)
            costCenter.costItemsByCode = {};

        costItem.costCenter = costCenter;
        if (costItem.costType)
            costCenter.costItemsByCode[costItem.costType.code] = costItem;
    }
    */

    // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {

    //     let name = "(new Cost Type item)";// TODO: nomenclature
    //     return { fieldName: CostCenter.nameof("name"), value: name };
    // }


    // Under SQL, records were given a negative pseudo-id when created on the client and then when pushed up to SQL we would
    // exclude the id in the sent data and wait for the returned actually id SQL assigned.  We did this for performance reasons mainly
    // on the costItem, which was a separate record under SQL and we could not afford to make the user wait for record creation.
    // Then when SQL returned with tha actual id, idChanged would be called to convert our pseudo-id to the actual SQL id assigned.
    // Not sure if we will need this under Mongo, assuming we can just create our own guid as the id using 'guid-typescript'.  
    // public idChanged(idOriginal: string, idNew: string) {
    //     if (idNew != idOriginal) {
    //         // if (this.estimate) {
    //         //     /*
    //         //     this.estimate.costCenters.forEach(cc => {
    //         //         for (let propCostType in cc.costItemsByCode) {
    //         //             let costItem = cc.costItemsByCode[propCostType];
    //         //             if (costItem && costItem.costCenterId == idOriginal)
    //         //                 costItem.costCenterId = idNew;
    //         //         }
    //         //     });
    //         //     */
    //         //     this.estimate.estimateItems.forEach(ei => {
    //         //         for (let propCostType in ei.costItemsByCode) {
    //         //             let costItem = ei.costItemsByCode[propCostType];
    //         //             if (costItem && costItem.costCenterId == idOriginal)
    //         //                 costItem.costCenterId = idNew;
    //         //         }
    //         //     });

    //         //     this.estimate.costCenters.removeById(idOriginal);
    //         //     this.id = idNew;
    //         //     this.estimate.costCenters.add(this);
    //         // }
    //     }
    // }

    // This can be called before a record field is changed by the user to make sure that the change does not cause a
    // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
    // public uniqueCollisionOnFieldChange(fieldName: string, value: any, allCostCenters: CostCenter[]): boolean {
    //     // OTM
    //     //if (!this.estimate)
    //     //    return false;

    //     // OTM
    //     //if ( ! allCostCenters) 
    //     //    allCostCenters = this.estimate.costCenters.getAll();

    //     if (fieldName != CostCenter.nameof("code"))
    //         return false;

    //     let code = value;

    //     if (code == "")
    //         return false;

    //     let collision = allCostCenters.any(costCenter => { return costCenter.id !== this.id && costCenter.code == code; });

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

    public recalcOnFieldChange(fieldNameChanged: string): object {
        // nothing to do
        return {};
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
    // getFieldInfoList(typeId: string): FieldInfo[] {

    //     if (typeId == CostCenter.typeId)
    //         return this.getTypeFieldInfos();

    //     return [];
    // }

    // // return a list of fields that this type of record has - this is mainly for view editing and also error message nomanclature
    // getTypeFieldInfos(): FieldInfo[] {
    //     let templates: TemplateFieldInfo[] | undefined;
    //     //OTM
    //     // if (this.estimate)
    //     //     templates = this.estimate.getFieldInfoTemplatesByTypeId(CostCenter.typeId);

    //     return EstimateFieldsLoader.getCostTypeFieldInfos(templates);
    // }

    // // is the given field on this item in the incomplete state
    // isFieldIncomplete(fieldName: string): boolean {
    //     if (fieldName === CostCenter.nameof("code")) {
    //         if (this.isIncomplete) {
    //             if (!this.code)
    //                 return true;
    //         }
    //     }

    //     return false;
    // }
}

