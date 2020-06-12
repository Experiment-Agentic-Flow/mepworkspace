import { DataType } from "../field/DataType";
import { EstimateItem, EstimateItemGroupRow, CostTypeAndFieldName } from './EstimateItem'
import { EstimatingEntity, EstimatingGroupEntity, TwineRec } from './TwineRec'
//import { WbsItem, WbsItemGroupRow } from './WbsItem'
//import { WbsType } from './WbsType'
import { WbsItemLike as WbsItem } from './WbsLike';
//import { WbsItem  } from './WbsItem'
import { WbsTypeLike as WbsType } from './WbsLike';
import { WbsHierarchyLike as WbsHierarchy } from './WbsLike';

import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { WbsLink } from './WbsLink'
import { ViewRecParent } from '../view/ViewRec'
//import { ViewInfo } from '../view/ViewInfo'
import { FieldInfo, FieldValueGetter } from '../field/FieldInfo'
import { FieldPath } from '../field/FieldPath'
import { TemplateFieldInfo } from '../field/TemplateFieldInfo'
import { EstimateFieldsLoader } from './EstimateFieldsLoader'
import { UpdateToEstimate } from '../services/UpdateToEstimate';
import { AddItemToEstimate } from '../services/AddItemToEstimate';
import { TwineException } from "../services/TwineException";
import { RepositoryById } from '../util/RepositoryById';
import { TypeId } from './TypeId';
//import { Guid } from 'guid-typescript';
import { Guid } from '../util/guid';
import { Undefined } from '../util/undefined';
//import { CostTypeFlags } from "@hcworkspace/twine-libraries";
import { TranslocoService } from "@ngneat/transloco";
import { MEPEstimateDto, MEPEstimateCustomPayload } from "@hcworkspace/twine-persist";

export class EstimateBase extends TwineRec {
    id: string;
    name: string;
    createdOn: Date;
    lastModifiedOn: Date;
    lastModifiedBy: string;
    readOnly: boolean;
    isCostLibrary: boolean;
    connectId: string;
    thumbnailId: string;
}

export class Estimate extends EstimateBase implements ViewRecParent {
    static typeId = TypeId.Estimate;

    public testAssembly123: boolean;
    public testAssemblyShowEnd: boolean;

    //public estimateFieldInfoTemplates: Map<string, TemplateFieldInfo[]>;
    //private _estimateItemFieldInfos: FieldInfo[] | null;
    private _estimateItemTotalsFieldNames: string[] | null;

    public estimateItems: RepositoryById<EstimateItem>;
    public wbsTypes: RepositoryById<WbsType>;
    public wbsHierarchies: RepositoryById<WbsHierarchy>;
    public systemWbsTypes: RepositoryById<WbsType>;
    public wbsItems: RepositoryById<WbsItem>;
    public costTypes: RepositoryById<CostType>;
    public costCenters: RepositoryById<CostCenter>;
    //private _nextNewRecordId: string;
    //OTM private _messageService: MessageService;
    private _addItemToDbEstimate: AddItemToEstimate;
    private _updateToDbEstimate: UpdateToEstimate;
    private _keyWbsTypeFieldName: string | null;
    private _mapRepositories: Map<string, RepositoryById<{ id: string }>>;
    private _nextGroupRowId: number;
    private _thisEstimateIsACostLibrary: boolean;
    private _estimateItemNextOrder: number;
    // temp
    public info: EstInfo = new EstInfo();

    // temp
    public currentEstimateItem: EstimateItem | undefined;

    // TODO remove, have for demo
    public tempHideWbsItemEditRows: boolean;

    // putting prodUnits here is handy, but might put it somewhere else someday
    public prodUnits: { id: string, name: string }[] = [];

    constructor(estimateId: string, name: string = "") {
        super(Estimate.typeId, estimateId);

        this.name = name;

        this._mapRepositories = new Map<string, RepositoryById<{ id: string }>>();

        this.estimateItems = new RepositoryById<EstimateItem>(entity => this.addEstimatingEntity(this, entity), entity => this.removeEstimateItem(entity));
        this.wbsTypes = new RepositoryById<WbsType>(entity => this.addWbsType(this, entity), undefined);
        this.wbsHierarchies = new RepositoryById<WbsHierarchy>(undefined, undefined);
        
        this.wbsItems = new RepositoryById<WbsItem>(entity => this.addWbsItem(this, entity), entity => this.removeWbsItem(entity));
        this.costCenters = new RepositoryById<CostCenter>(entity => this.addCostCenter(this, entity), undefined);
        this.costTypes = new RepositoryById<CostType>(entity => this.addCostType(this, entity), undefined);
        //this.costItems = new RepositoryById<CostItem>(entity => this.addEstimatingEntity(this, entity), entity => this.removeCostItem(entity));

        this._mapRepositories.set(EstimateItem.typeId, this.estimateItems);
        this._mapRepositories.set(TypeId.WbsType, this.wbsTypes);
        this._mapRepositories.set(TypeId.WbsItem, this.wbsItems);
        this._mapRepositories.set(TypeId.CostType, this.costTypes);
        //this._mapRepositories.set(TypeId.CostItem, this.costItems);
        this._mapRepositories.set(TypeId.CostCenter, this.costCenters);

        //this._nextNewRecordId = 0;
        //this._estimateItemFieldInfos = null;
        this._estimateItemTotalsFieldNames = null;
        this._keyWbsTypeFieldName = null;

        // temp
        this._thisEstimateIsACostLibrary = false; // TODO hook this up someday

        // TODO: localize
        this.prodUnits.push({ id: "1", name: "qty/time" });
        this.prodUnits.push({ id: "2", name: "time/qty" });

        this.tempHideWbsItemEditRows = true;
        // this.estimateFieldInfoTemplates = new Map<string, TemplateFieldInfo[]>();
        // this.estimateFieldInfoTemplates.set(EstimateItem.typeId, []);
        // this.estimateFieldInfoTemplates.set(TypeId.WbsItem, []);
        // this.estimateFieldInfoTemplates.set(TypeId.WbsType, []);
        // this.estimateFieldInfoTemplates.set(TypeId.CostType, []);
        // this.estimateFieldInfoTemplates.set(TypeId.CostCenter, []);

        this.testAssembly123 = false;
        this.testAssemblyShowEnd = false;
    }
//OTM 
/*
    get messageService(): MessageService {
        return this._messageService;
    }

    set messageService(value: MessageService) {
        this._messageService = value;
    }
*/
    set addItemToDbEstimate(value: AddItemToEstimate) {
        this._addItemToDbEstimate = value;
    }

    get addItemToDbEstimate(): AddItemToEstimate {
        return this._addItemToDbEstimate;
    }

    set updateToDbEstimate(value: UpdateToEstimate) {
        this._updateToDbEstimate = value;
    }

    get updateToDbEstimate(): UpdateToEstimate {
        return this._updateToDbEstimate;
    }

    public getNextEstimateItemOrder(): number {
        if (this._estimateItemNextOrder == undefined) {
            let maxOrder = 0;
            let items = this.estimateItems.getAll();

            items.forEach(ei => { if (ei.order > maxOrder) maxOrder = ei.order + 1 });
            this._estimateItemNextOrder = maxOrder + 1;
        }

        this._estimateItemNextOrder++;

        return this._estimateItemNextOrder;
    }

    public setNextEstimateItemOrder(estimateItems: EstimateItem[]): void {
        if (this._estimateItemNextOrder == undefined) {
            let maxOrder = Undefined.toZero(this._estimateItemNextOrder);
            estimateItems.forEach(ei => { if (ei.order > maxOrder) maxOrder = ei.order + 1 });
            this._estimateItemNextOrder = maxOrder + 1;
        }
    }


    public repairEstimateItemsOrder(items: EstimateItem[]): EstimateItem[] {

        let repaired: EstimateItem[] = [];
        items.forEach(ei => {
            if (ei.order == 0) {
                ei.order = this.getNextEstimateItemOrder();
                repaired.push(ei);
            }
        });

        return repaired;
    }


    // if we need to create a new record, generate a guid.  If it is not a real record (like a row heading), set pseudo to true
    public getNewRecordId(pseudo: boolean = false): string {
        let id = pseudo ? "@" : "";

        id += Guid.createAsString();

        return id;
    }

    // tslint:disable-next-line:member-ordering
    public static isPseudoId(id: string): boolean {
        return id && id.startsWith("@");
    }
/*
    public newRecordCreated(typeId: string, entity: EstimatingEntity) {
        if (this.addItemToDbEstimate)  
            this.addItemToDbEstimate.addNewItem(entity.typeId, entity.estimate, entity, "");
    }
*/
    public fieldWasChanged(entity: EstimatingEntity, fieldName: string, changeMethod: string) {
        //const userName = "Dan"; // TODO: fix

        let resolved = entity.resolveToUpdateableEntityAndField(entity, fieldName);
        if (resolved != undefined && this.updateToDbEstimate) {
          this.updateToDbEstimate.updateItem(entity.typeId, resolved.entity, resolved.fieldName, {}, changeMethod);
        }
    }

    // get estimateItemFieldInfos(): FieldInfo[] {
    //     if (this._estimateItemFieldInfos == null)
    //         this._estimateItemFieldInfos = EstimateFieldsLoader.getEstimateItemFieldInfos(this.translation,this.getFieldInfoTemplatesByTypeId(EstimateItem.typeId), this.costTypes.getAll(), this.wbsTypes.getAll());

    //     return this._estimateItemFieldInfos;
    // }

    // set estimateItemFieldInfos(value: FieldInfo[]) {
    //     this._estimateItemFieldInfos = value;
    //     this._estimateItemTotalsFieldNames = null; // force reload
    // }

    get estimateItemTotalsFieldNames(): string[] {
        if (this._estimateItemTotalsFieldNames)
            return this._estimateItemTotalsFieldNames;
/*
        const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
        const costItemsDot = EstimateItem.getCostItemsByCodeFieldName() + ".";
        const fieldNames: string[] = [];
        let allFields = this.estimateItemFieldInfos;

        allFields.forEach((entry) => {
            let include = false;
            let fieldName: string = entry.fieldName;
            if (fieldName == EstimateItem.nameof("total"))
                include = true;
            else if (fieldName.startsWith(costItemsDot)) {
                //DVRBCB include = this.isTotalizeQuantityCostItemFieldName(fieldName) || this.isTotalsCostItemFieldName(fieldName);
            }

            if (include)
                fieldNames.push(entry.fieldName);
        });
*/
        let fieldNames: string[] = [];

        fieldNames.push(FieldPath.nameof<EstimateItem>("total"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("grossTotal"));

        this.costTypes.forEach(ct => {
            let fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("total")));
            fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("grossTotal")));
            if (!ct.quantityIsNotTotalizable)
                fieldNames.push(FieldPath.makeObjectPath(fieldName, ct.code, FieldPath.nameof<CostItem>("quantity")));
        });

        this._estimateItemTotalsFieldNames = fieldNames;
        return this._estimateItemTotalsFieldNames;
    }

    // DVRBCB
    // private isTotalizeQuantityCostItemFieldName(fieldName: string) {
    //     const ctfn = this.getCostTypeAndFieldName(fieldName);

    //     if (ctfn && ctfn.costType && (ctfn.costType.costTypeFlags & CostTypeFlags.QuantityIsTotalizable) && ctfn.fieldName == CostItem.nameof("quantity"))
    //         return true;

    //     return false;
    // }

    private isTotalsCostItemFieldName(fieldName: string) {
        const costItemsDot = EstimateItem.getCostItemsByCodeFieldName() + ".";
        if (fieldName.startsWith(costItemsDot)) {
            let parts = fieldName.split(".");
            if (parts.length > 2) {
                if (parts[2] == CostItem.nameof("total"))
                    return true;
            }
        }

        return false;
    }

    // TODO: remove this? It appears to be unused
    /*
    public notifyViewStateItemSetChanged(viewState: ViewState) {
        let viewRecs = this.estimateItems.getAll();
        let viewRecTypeId = EstimateItem.typeId as number;

        viewState.setViewRecs(
            viewRecTypeId,
            viewRecs,
            (id: string, recTypeId: string) => this.gridGroupRowFactory(id, recTypeId));
    }
    */
    // DVRBCB
    // public getCostTypeAndFieldName(fieldName: string): CostTypeAndFieldName | undefined {
    //     const costItemsPropName = EstimateItem.getCostItemsByCodeFieldName();

    //     let parts = fieldName.split(".");

    //     if (parts.length < 3)
    //         return undefined;

    //     if (parts[0] != costItemsPropName)
    //         return undefined;

    //     let costType: CostType | undefined = undefined;
    //     if (this) {
    //         let costTypeCode = parts[1];
    //         costType = this.getCostTypeByCode(costTypeCode);
    //     }

    //     if (costType == undefined)
    //         return undefined;

    //     return new CostTypeAndFieldName(costType, parts[2]);
    // }

    
    public fromDto(mepEstimateDto: MEPEstimateDto) {
        if (mepEstimateDto && mepEstimateDto.customPayload) {
            const payload = MEPEstimateCustomPayload.fromString(mepEstimateDto.customPayload);
            this.info.jobSize = payload.projectSize;
            this.info.jobUnit = payload.projectUnit;
        }
    }

    public toDto(mepEstimateDto: MEPEstimateDto) {
        if (mepEstimateDto && mepEstimateDto.customPayload) {
            const payload = MEPEstimateCustomPayload.fromString(mepEstimateDto.customPayload);   

            payload.projectSize = this.info.jobSize;
            payload.projectUnit = this.info.jobUnit;
            mepEstimateDto.customPayload = payload.toString();
        }
    }
    
    // Do any final sorting out of stuff after the estimate has completed loading
    estimateIsLoaded(): void {
        this.ensureDefaultCostType();
        this.ensureKeyWbsType();
        //this._estimateItemFieldInfos = null;
        this._estimateItemTotalsFieldNames = null;
    }

    private addWbsType(estimate: Estimate, wbsType: WbsType) {
        //wbsType.estimate = estimate;
        wbsType.estimateId = estimate.id;
        wbsType.wbsItems.forEach(wbsItem => { /*wbsItem.estimate = estimate, */wbsItem.estimateId = estimate.id; });
    }

    private addWbsItem(estimate: Estimate, wbsItem: WbsItem) {
        //wbsItem.estimate = estimate;
        wbsItem.estimateId = estimate.id;
    }


    getWbsTypeByCode(code: string): WbsType | undefined {
        return this.wbsTypes.firstOrDefault(wt => wt.code == code);
    }

    private addEstimatingEntity(estimate: Estimate, entity: EstimatingEntity) {
        entity.estimate = estimate;
        entity.estimateId = estimate.id;
    }

    //private removeEstRec(entity: EstimatingEntity) {
    //    // nothing to do
    //}

    private removeEstimateItem(estimateItem: EstimateItem): void {
        // TODO: ponder this
        //if (estimateItem.childItems) {
        //   estimateItem.childItems.forEach(child => this.estimateItems.removeById(child.id));
        //}
    }
   
    private removeWbsItem(wbsItem: WbsItem): void {
        if (wbsItem.wbsType && wbsItem.wbsType.wbsItems) {
            wbsItem.wbsType.wbsItems.removeById(wbsItem.id);
            this.estimateItems.forEach(ei => ei.wbsItems.removeById(wbsItem.id));
        }
    }

    private addCostType(estimate: Estimate, costType: CostType) {
        this.addEstimatingEntity(estimate, costType);

        costType.getAllChildren(CostItem.typeId).forEach(costItem => costItem.estimate = costType.estimate);
    }

    private addCostCenter(estimate: Estimate, costCenter: CostCenter) {
        this.addEstimatingEntity(estimate, costCenter);

        costCenter.getAllChildren(CostItem.typeId).forEach(costItem => costItem.estimate = costCenter.estimate);
    }

    getCostTypeByCode(code: string): CostType | undefined {
        let parts = code.split("@");
        code = parts[0];
        return this.costTypes.firstOrDefault(ct => ct.code == code);
    }
    /*
    getCostCenterByCode(code: string): CostCenter | undefined {
        return this.costCenters.firstOrDefault(cc => cc.code == code);
    }
    */
    // private addCostItem(estimate: Estimate, costItem: CostItem) {
    //     this.addEstimatingEntity(estimate, costItem);
    // }

    private removeCostItem(costItem: CostItem): void {
        if (costItem.costType && costItem.costType.costItems) {
            costItem.costType.costItems.removeById(costItem.id);
            if (costItem.estimateItem)
                costItem.estimateItem.removeCostItemByCode(costItem);
        }
    }

    public getDefaultCostType(): CostType | undefined {
        return this.costTypes.firstOrDefault(ct => ct.isDefaultType);
    }

    public getKeyWbsType(): WbsType | undefined {
        return this.wbsTypes.firstOrDefault(wbsType => wbsType.isKeyType);
    }

    public get keyWbsTypeFieldName(): string {
        if (this._keyWbsTypeFieldName)
            return this._keyWbsTypeFieldName;

        let wbsType = this.getKeyWbsType();
        if (wbsType) {
            const wbsItemsDot = EstimateItem.getWbsItemsByCodeFieldName() + ".";
            const nameFieldName = FieldPath.nameof<WbsItem>("name");
            const codeFieldName = FieldPath.nameof<WbsItem>("code");
            
            this._keyWbsTypeFieldName = wbsItemsDot + wbsType.code + (wbsType.wbsItemsHaveCodes ? codeFieldName : nameFieldName);
            return this._keyWbsTypeFieldName;
        }

        // TODO: probably should throw an exception here 

        return "";
    }
    /*
    public keyWbsTypeChanged(): void {

        // TODO we would have to a whole lot more if we allowed changing this on a Cost Library.
        if (this._thisEstimateIsACostLibrary)
            throw "Not implemented yet: keyWbsTypeChanged() on a cost library";

        this.estimateItems.forEach(item => item.resetKeyWbsItem());
    }
    */
    // Go through the cost types and ensure that one (and only one) of them is marked as default.  Return false if
    // if that was not the case and fixes had to be made 
    // Ideally this would never need to do anything because this would be set correctly inb the database, but 
    // is here just to make sure...
    ensureDefaultCostType(): boolean {
        let costTypeMakeDefault: CostType | undefined = undefined;
        //let costTypes = this.getCostTypesAsArray();
        let count = 0;
        let last: CostType | undefined = undefined;

        this.costTypes.forEach(costType => {
            //++count;
            if (costType.isDefaultType) {
                ++count;
                last = costType;
            }
        });

        if (count == 1)
            return true;

        if (count > 1) {
            this.costTypes.forEach(costType => { if (costType != last) costType.isDefaultType = false; });
            return false;
        }

        // OK, none were default

        // pick the first one that is not rate-based (so avoid labor, equip, material) 
        this.costTypes.forEach(costType => {
            if (! costType.hasRate)
                costTypeMakeDefault = costType;
        });

        let length = this.costTypes.length;

        // if we did not find one, then just pick the last one
        if (costTypeMakeDefault == undefined && length > 0)
            costTypeMakeDefault = this.costTypes.getAll()[length - 1];

        if (costTypeMakeDefault)
            costTypeMakeDefault.isDefaultType = true;

        return false;
    }

    // Go through the wbs types and ensure that one (and only one) of them is marked as default.  Return false if
    // if that was not the case and fixes had to be made 
    ensureKeyWbsType(): boolean {
        let wbsTypeMakeDefault: WbsType | undefined;
        let wbsTypes = this.wbsTypes.getAll();
        let count = 0;
        let first: WbsType | undefined;

        wbsTypes.forEach(wbsType => {
            if (wbsType.isKeyType) {
                ++count;
                if (first == undefined)
                    first = wbsType;
            }
        });
      
        if (count == 1)
            return true;

        if (count > 1) {
            wbsTypes.forEach(wbsType => { if (wbsType != first) wbsType.isKeyType = false; });
            return false;
        }
      
        // pick the bottom level of the first hierarchy found
        wbsTypes.forEach(wbsType => {
            if (!wbsTypeMakeDefault) {
                let hasChildWbsType = wbsTypes.firstOrDefault(wt => wt.parentWbsType == wbsType);

                if (!hasChildWbsType && wbsType.parentWbsType)
                    wbsTypeMakeDefault = wbsType;
            }
        });

      
        if (wbsTypeMakeDefault)
            wbsTypeMakeDefault.isKeyType = true;

        return false;
    }

    public getAllChildren(recTypeId: string): { id: string }[] {
        let rep = this.getRepositoryByTypeId(recTypeId);
        if (rep)
            return rep.getAll();

        return [];
    }

    get estimateItemsMustBeUnique(): boolean {
        return this._thisEstimateIsACostLibrary;
    }

    // use id tuples (which came from SQL) to connect WbsItems and EstItems.
    connectWbsItemsToEstimateItems(wbsLinks: WbsLink[]) {//, wbsItemsOpt?: object) {
        let lastEstimateItem: EstimateItem | undefined = undefined;
        let lastWbsItem: WbsItem | undefined = undefined;

        for (let wbsLink of wbsLinks) {
            if (lastEstimateItem == undefined || wbsLink.itemId != lastEstimateItem.id) {
                let foundEstimateItem = this.estimateItems.getById(wbsLink.itemId);
                if (foundEstimateItem)
                    lastEstimateItem = foundEstimateItem;
                else
                    continue;
            }

            let estimateItem = lastEstimateItem;

            if (lastWbsItem == undefined || wbsLink.wbsItemId != lastWbsItem.id) {
                //let foundWbsItem = wbsItemsOpt ? wbsItemsOpt[this.idToKey(wbsLink.wbsId)] : this.getWbsItemById(wbsLink.wbsId);
                let foundWbsItem = this.wbsItems.getById(wbsLink.wbsItemId);
                if (foundWbsItem)
                    lastWbsItem = foundWbsItem;
                else
                    continue;
            }

            let wbsItem = lastWbsItem;

            if (estimateItem && wbsItem) {
                estimateItem.wbsItems.add(wbsItem);
            }
        }

        let timeStart = Date.now();;

        // Make sure all estimateItems are hooked up to all wbsTypes, including parentWbsItems.  
        // If not attach to unassigned wbsitem for each wbsType

        let wbsTypes = this.wbsTypes.getAll();
        let estimateItems = this.estimateItems.getAll();
        estimateItems.forEach(estimateItem => {
            let wbsItems = estimateItem.getWbsItemsAsArray();
            let changed = false;

            wbsItems.forEach(wbsItem => {
                while (wbsItem.parentWbsItem && wbsItems.indexOf(wbsItem.parentWbsItem) < 0 && wbsItem.parentWbsItem.wbsType) {
                    estimateItem.wbsItems.add(wbsItem.parentWbsItem);
                    wbsItem = wbsItem.parentWbsItem;
                    changed = true;
                }
            });

            if (changed)
                wbsItems = estimateItem.getWbsItemsAsArray();

            if (wbsItems.length !== wbsTypes.length) {
                let wbsTypesMissing: WbsType[] = [];
                wbsTypes.forEach(wbsType => {
                    let found = wbsItems.firstOrDefault(wbsItem => wbsType.id === wbsItem.wbsTypeId);
                    if (!found)
                        wbsTypesMissing.push(wbsType);
                });

                wbsTypesMissing.forEach(wbsType => {
                    let unassignedWbsItem = wbsType.unassignedWbsItem;
                    if (unassignedWbsItem)
                        estimateItem.wbsItems.add(unassignedWbsItem);
                });
            }
        });

        let timeEnd = Date.now();
        let secondsPassed = ((timeEnd - timeStart) / 1000);
        console.log("wired up unassignned wbsItems to estimateitems in " + secondsPassed + " seconds.");
    }

    // use the ids in the estItems and costItems to connect them
    
    connectCostItemToEstimateItem(costItem: CostItem, estimateItem: EstimateItem) {
        if (estimateItem && costItem && costItem.costType) {
            estimateItem.costItemsByCode[costItem.costType.code] = costItem;
        }
    }
    

    // use the ids in the estItems and costItems to connect them
    connectCostItemToCostCenter(costItem: CostItem, costCenter: CostCenter) {
        if (costCenter && costItem && costItem.costType && costItem.costType.code) {
            costItem.costCenter = costCenter;
            //costCenter.costItemsByCode[costItem.costType.code] = costItem;
        }
    }

    // use the ids in the estItems and costItems to connect them
    
    connectCostItemsToEstimateItems() {
        this.costTypes.forEach(costType => {
            let estimateItem: EstimateItem | undefined = undefined;
            let lastEstimateItem: EstimateItem | undefined = undefined;
            costType.costItems.forEach(costItem => {
                //if (costItem.itemId) {
                    if (lastEstimateItem && lastEstimateItem.id == costItem.itemId)
                        estimateItem = lastEstimateItem;
                    else
                        estimateItem = this.estimateItems.getById(costItem.itemId);

                    if (estimateItem) {
                        if (!this.isCostLibrary)
                            this.connectCostItemToEstimateItem(costItem, estimateItem);
                        else {
                            if (!costItem.costCenterId)
                                this.connectCostItemToEstimateItem(costItem, estimateItem);
                            else {
                                /*
                                let costCenterInEstimate = this.costCenters.getById(costItem.costCenterId);
                                if (costCenterInEstimate) {
                                    let costCenterInItem = estimateItem.costCenters[costCenterInEstimate.code] as CostCenter;
                                    if (!costCenterInItem) {
                                        // each estimate item gets a clones set of cost centers to hang the costItems of
                                        costCenterInItem = new CostCenter(this.id, 0, costCenterInEstimate.name, costCenterInEstimate.code);
                                        costCenterInItem.estimate = this;
                                        estimateItem.costCenters[costCenterInEstimate.code] = costCenterInItem;
                                    }

                                    this.connectCostItemToCostCenter(costItem, costCenterInItem);
                                }
                                */
                            }
                        }

                    }
                //}
            });

        });
    }
    
    // connectCostItemsToCostCenters() {
    //     this.costTypes.forEach(costType => {
    //         if (costType) {
    //             let costCenter: CostCenter | undefined = undefined;
    //             let lastCostCenter: CostCenter | undefined = undefined;
    //             costType.costItems.forEach(costItem => {
    //                 if (costItem.costCenterId) {
    //                     if (lastCostCenter && lastCostCenter.id == costItem.costCenterId)
    //                         costCenter = lastCostCenter;
    //                     else
    //                         costCenter = this.costCenters.getById(costItem.costCenterId);

    //                     if (costCenter)
    //                         this.connectCostItemToCostCenter(costItem, costCenter);
    //                 }
    //             });
    //         }
    //     });
    // }

    connectEstimateItemToParents(estimateItem: EstimateItem) {
        // for now, only parent/child relationship is assembly members
        if (estimateItem.parentItemId) {
            let parent = this.estimateItems.getById(estimateItem.parentItemId);
            if (parent) {
                if (!parent.childItems)
                    parent.childItems = [];
                parent.childItems.push(estimateItem);
                if (!estimateItem.parentItems)
                    estimateItem.parentItems = [];
                estimateItem.parentItems.push(parent);
            }
        }
    }

    deleteEstimateItem(estimateItem: EstimateItem) {
        estimateItem.isDeleted = true;
    }

    deleteCostItem(costItem: CostItem) {
        costItem.isDeleted = true;
        if (costItem.costType != undefined) {
            costItem.costType.costItems.removeById(costItem.id);
            let code = costItem.costType.code;
            if (code) {
                if (costItem.estimateItem != undefined &&
                    costItem.estimateItem.costItemsByCode[code] != undefined) {
                    delete costItem.estimateItem.costItemsByCode[code];
                }
            }
        }
    }

    deleteWbsItem(wbsItem: WbsItem) {
        wbsItem.isDeleted = true;
        if (wbsItem.wbsType != undefined) {
            wbsItem.wbsType.wbsItems.removeById(wbsItem.id);
            let code = wbsItem.wbsType.code;
            if (code)
                this.estimateItems.forEach(ei => {
                    if (ei.wbsItems != undefined && ei.wbsItems[code] != undefined)
                        delete ei.wbsItems[code];
                });
        }
    }

    deleteWbsType(wbsType: WbsType) {
        // TODO
    }


    totalizeWbsItems(): void {
        //let estimateItems = this.estimateItems.getAll();

        this.wbsTypes.forEach(wbsType => wbsType.wbsItems.forEach(wbsItem => wbsItem.total = 0));

        this.estimateItems.forEach(estimateItem => {
            estimateItem.wbsItems.forEach(wbsItem => {
                wbsItem.total += estimateItem.total;
            });
        });
    }

    totalizeWbsItem(wbsType: WbsType): void {
        let estimateItems = this.estimateItems.getAll();
        let wbsItems = wbsType.wbsItems.getAll();

        wbsItems.forEach(wbsItem => wbsItem.total = 0);

        for (let estimateItem of estimateItems) {
            for (let wbsItem of wbsItems) {
                wbsItem.total += estimateItem.total;
            }
        }
    }

    public getEstRecByTypeAndId(recTypeId: string, itemId: string): {id: string} | undefined {
        let entity: {id: string} | undefined;
        let rep = this.getRepositoryByTypeId(recTypeId);

        if (rep)
            entity = rep.getById(itemId);

        return entity;
    }

    public removeEstRecByTypeAndId(recTypeId: string, id: string): boolean {
        let foundAndRemoved = false;
        let rep = this.getRepositoryByTypeId(recTypeId);

        if (rep)
            foundAndRemoved = rep.removeById(id);

        return foundAndRemoved;
    }

    public copyFieldValue(estimateFrom: Estimate, fieldName: string): any {
        const value = FieldPath.getValueFromPropertyPath(estimateFrom, fieldName);
        return FieldPath.setValueFromPropertyPath(this, fieldName, value);
    }

    public setFieldValue(fieldName: string, value: any): any {
        return FieldPath.setValueFromPropertyPath(this, fieldName, value);
    }

    public getFieldValue(fieldName: string): any {
        return FieldPath.getValueFromPropertyPath(this, fieldName);
    }

    // public getFieldInfoList(typeId: string): FieldInfo[] {
    //     if (typeId == EstimateItem.typeId)
    //         return this.estimateItemFieldInfos;
    //     /* TODO
    //     if (typeId == CostType.typeId)
    //         return EstimateFieldsLoader.getCostTypeFieldInfos(this);

    //     if (typeId == WbsType.typeId)
    //         return EstimateFieldsLoader.getWbsTypeFieldInfos(this);
    //     */
    //     return [];
    // }

    private getNextGroupRowId(): string {
        // create dummy id, prefix it with a special char just for easy identifying when debugging  
        return "%" + (++this._nextGroupRowId);
    }

    gridGroupRowFactory(params: { typeId: string }, optTemplateRec?: EstimatingEntity): EstimatingGroupEntity {
        let newRec: EstimatingGroupEntity;
        let typeId = params.typeId;
        if (typeId == EstimateItem.typeId) {
            newRec = new EstimateItemGroupRow(this.id, this.getNextGroupRowId());
        } else {
            console.log("Should not get here: new EstimatingEntity");
            newRec = new EstimatingGroupEntity(this.id, typeId, undefined);
        }

        newRec.estimate = this;
        newRec.estimateId = this.id;
        return newRec;
    }

    public retotalWbsItems() {
        let estimate = this;
        //let items = estimate.estimateItems.getAll();
        //let wbsTypes = estimate.wbsTypes.getAll();
        let wbsTypeJobCostCategory : WbsType | undefined;

        estimate.wbsTypes.forEach(wbsType => {
            // if (wbsType.isJobCostCategoryType)
            //     wbsTypeJobCostCategory = wbsType;

            wbsType.wbsItems.forEach(wbsItem => {
                wbsItem.clearWbsItemTotal();
            });
        });

        estimate.estimateItems.forEach(item => {
            //let wbsItems = item.getWbsItemsAsArray();
            item.wbsItems.forEach(wbsItem => {
                wbsItem.total += item.total;
                if (wbsItem.quantity)
                    wbsItem.unitCost = wbsItem.total / wbsItem.quantity;
            });


            // job cost category requires some extra effort of iterating through the costitems
          // DVBCB
            // if (wbsTypeJobCostCategory) {
            //     let costItems = item.getCostItemsAsArray();

            //     costItems.forEach(costItem => {
            //         if (costItem.costType) {
            //             let wbsItem: WbsItem = costItem.jobCostCategoryWbsItem;
            //             if (!wbsItem && wbsTypeJobCostCategory)
            //                 wbsItem = wbsTypeJobCostCategory.unassignedWbsItem;

            //             if (wbsItem) {
            //                 let code = costItem.costType.code;
            //                 wbsItem.addToWbsItemCostTypeTotals(code, costItem.total);
            //             }
            //         }
            //     });
            // }
        });

    }

    public retotalWbsItemsFromDelta(item: EstimateItem, totalDelta: number, costTypeDeltas: object) {
        let estimate = this;
        //let wbsItems = item.getWbsItemsAsArray();

        item.wbsItems.forEach(wbsItem => {
            wbsItem.total += totalDelta;
            if (wbsItem.quantity)
                wbsItem.unitCost = wbsItem.total / wbsItem.quantity;
        });

        let costItems = item.getCostItemsAsArray();

        costItems.forEach(costItem => {
            if (costItem.jobCostCategoryWbsItem && costItem.costType && costTypeDeltas) {
                let wbsItem = costItem.jobCostCategoryWbsItem;
                let code = costItem.costType.code;
                if (costTypeDeltas[code]) {
                    let costTypeTotalDelta = Undefined.toValue(costTypeDeltas[code].total, 0);
                    if (costTypeTotalDelta) {
                        wbsItem.addToWbsItemCostTypeTotals(code, costTypeTotalDelta);
                    }
                }
            }
        });
    }

    public getRepositoryByTypeId(typeId: string): RepositoryById<{ id: string }> | undefined {
        let estimate = this;
        let rep = this._mapRepositories.get(typeId);
        if  ( ! rep)
            TwineException.logException("type " + typeId + " does not have a repository")

        return rep;
    }

    // public getFieldInfoTemplatesByTypeId(typeId: string): TemplateFieldInfo[] | undefined {
    //     let templates = this.estimateFieldInfoTemplates.get(typeId);

    //     return templates;
    // }
    parseCustomPayload(value: string) {
        this.info = new EstInfo;
        if (value) {
            let obj = JSON.parse(value);
            this.info.projectSize = obj.projectSize;
            this.info.unitId = obj.unitId;
            this.info.attributeWbsTypeIds = obj.attributeWbsTypeIds;
        }
        if (!this.info.attributeWbsTypeIds) {
            this.info.attributeWbsTypeIds = [];
        }
    }
}            

export class EstInfo {
    // May rename back to jobSize and jobUnit (but need to convert saved one)
    projectSize: number;
    unitId: string;
    attributeWbsTypeIds: string[];
}
