import { EstimateItem, EstimateItemGroupRow } from './EstimateItem'
import { EstimatingEntity, EstimatingGroupEntity, TwineRec } from './TwineRec'
//import { WbsItem, WbsItemGroupRow } from './WbsItem'
import { WbsType } from './WbsType'
import { WbsItem  } from './WbsItem'
import { WbsHierarchy } from './WbsHierarchy';

import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { WbsLink } from './WbsLink'
import { ViewRecParent } from '@hcworkspace/ecui/ui-common'
import { Enumerable, FieldInfo, RepositoryByCode, RepositoryByName, TwineException } from '@hcworkspace/ecui/utils-common';
import { RepositoryById, RepositoryByKey, RepositoryByKeys } from  "@hcworkspace/ecui/utils-common";

import { TypeId } from './TypeId';
import { Guid } from 'guid-typescript';
import { Undefined } from  "@hcworkspace/ecui/utils-common";;
import { MEPEstimateCustomPayload, MEPEstimateDto } from "@hcworkspace/ecui/shared/estimates/data-access";
import { UnitWithCode } from "@hcworkspace/ecui/shared/units/data-access";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TotalsPageRowItem } from "./totalspagerowitem";
import { TotalsPageItem, TotalsPageItemCalculatedValue } from "./totalspageitem";
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
// tslint:disable: member-ordering

export class EstimateBase extends TwineRec {
    id: string;
    name: string;
    createdOn: Date;
    lastModifiedOn: Date;
    lastModifiedBy: string;
    readOnly: boolean;
    // TODO: Uncomment if needed
    //isCostLibrary: boolean;
    connectId: string;
    thumbnailId: string;
    // May not needed since MEPEstimateDto has it
    projectId: string;

}

export class EstInfo {
    static typeId = TypeId.EstimateInfo;
    static nameof = (name: keyof EstInfo) => name;

    estimateName: string; // this shadows the actial estimate name, but is here so we have a fieldName for a FieldInfo
    projectSize: number;
    projectUnit: string;
    attributeWbsTypeIds: string[] = [];
     // A WBS can be an alternate in estimate A but not in B, so store type IDs here. Storing alternate status/others is FU.
    alternateWbsTypeIds: string[] = [];
    alternateBaseEstimateName: string; 
}

export class Estimate extends EstimateBase implements ViewRecParent {
    static typeId = TypeId.Estimate;
    static nameof = (name: keyof Estimate) => name;

    public enableWbsQuantities = true;
    public enableKeyQuantityTypes = true;
    public enableRateTables = true;

    public testAssembly123: boolean;
    public testAssemblyShowEnd: boolean;

    public fieldInfoListsByTypeId = new RepositoryById<{id: string, fieldInfos: FieldInfo[]}>();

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
    public keyQuantityTypes: RepositoryById<KeyQuantityType>;
    public units: RepositoryByKey<UnitWithCode>;
    public totalsPageItems: RepositoryById<TotalsPageItem>;
    public labEqTrades: RepositoryByKeys<LabEqTradeOrPiece>;
    public labEqPieces: RepositoryByKeys<LabEqTradeOrPiece>;
    public labEqCrews: RepositoryByKeys<LabEqCrewOrFleet>;
    public labEqFleets: RepositoryByKeys<LabEqCrewOrFleet>;
    public labEqLaborRateTables: RepositoryByKeys<LabEqRateTable>;
    public labEqEquipmentRateTables: RepositoryByKeys<LabEqRateTable>;
    public labEqRateTableMembers: RepositoryByKeys<LabEqRateTableMember>;
    public labEqDatabases: RepositoryById<LabEqDatabase>;
    
    public formulaRepository: RepositoryById<Formula>;
    //private _nextNewRecordId: string;
    //OTM private _messageService: MessageService;
    //private _addItemToDbEstimate: AddItemToEstimate;
    //private _updateToDbEstimate: UpdateToEstimate;
    private _keyWbsTypeFieldName: string;
    private _mapRepositories: Map<string, RepositoryById<{ id: string }>>;
    private _nextGroupRowId: number;
    private _thisEstimateIsACostLibrary: boolean;
    private _estimateItemNextOrder: number;
    // temp
    public info: EstInfo = new EstInfo();
    public unassignedWbsItemName: "";
    public alternateWbsTypeCodes: string[] = [];

    // temp
    public currentEstimateItem: EstimateItem | undefined;

    // TODO remove, have for demo
    public tempHideWbsItemEditRows: boolean;

    public totalsPageRowItems: TotalsPageRowItem[] = [];

    // putting prodUnits here is handy, but might put it somewhere else someday
    //public prodUnits: { id: string, name: string }[] = [];

    public showTotalsPageDashesWhileRecalculating = true;
    public showGrossColumnDashesWhileRecalculating = true;

    // this controls this feature
    public assemblyHeadersHaveProdUnit: boolean = true;

    public toDto(): object {
      const dto = {} as EstimateBase;
      dto.id = this.id;
      dto.name = this.name;
      dto.projectId = this.projectId;
      dto.createdOn = this.createdOn;
      dto.lastModifiedOn = this.lastModifiedOn;
      dto.lastModifiedBy = this.lastModifiedBy;

      return dto;
    }


    public getFieldInfosByTypeId(typeId: string): FieldInfo[] {
      const result = this.fieldInfoListsByTypeId.getById(typeId);
      if (result)
        return result.fieldInfos ?? [];

      return [];
    }

    isAlternateWbsTypeOrHierarchy(wbsTypeOrHierarchy: WbsType | WbsHierarchy): boolean {
        if (this.info.alternateWbsTypeIds.length === 0)
            return false;

        let wbsHierarchy = wbsTypeOrHierarchy instanceof WbsHierarchy ? wbsTypeOrHierarchy : wbsTypeOrHierarchy.wbsHierarchy;
        const ids = [wbsHierarchy.id, ...wbsHierarchy.wbsTypes.map(wt => wt.id)];
        if (this.info.alternateWbsTypeIds.any(id => ids.indexOf(id) >= 0))
            return true;
        
        return false;
    }
  
    public updateAlternateActivation(wbsItemOpt?: WbsItem): boolean {
      let wasChanged = false;

      this.estimateItems.forEach(ei => {
        if (ei.updateAlternateActivation(wbsItemOpt))
          wasChanged = true;
      });

      return wasChanged;
    }

    public setFieldInfosByTypeId(typeId: string, fieldInfos: FieldInfo[]): void {
      this.fieldInfoListsByTypeId.add({id: typeId, fieldInfos: fieldInfos ?? []});
    }

    public get totalsPageItemNetCostId(): string {
        const netCost = this.totalsPageItems.firstOrDefault(tpi => tpi.isNetCosts);
        if (netCost)        
            return netCost.id;
        
        return "";
    }

    public get totalsPageItemGrandTotalId(): string {
        const grandTotal = this.totalsPageItems.firstOrDefault(tpi => tpi.isGrandTotal);
        if (grandTotal)        
            return grandTotal.id;
        
        return "";
    }

    constructor(estimateId: string, name: string = "") {
        super(Estimate.typeId, estimateId);

        this.netCostsByCostCode = {};
        this.total = 0;

        this.name = name;

        this._mapRepositories = new Map<string, RepositoryById<{ id: string }>>();

        this.estimateItems = new RepositoryById<EstimateItem>(entity => this.addEstimatingEntity(this, entity), entity => this.removeEstimateItem(entity));
        this.wbsTypes = new RepositoryById<WbsType>(entity => this.addWbsType(this, entity));
        this.wbsHierarchies = new RepositoryById<WbsHierarchy>();

        this.wbsItems = new RepositoryById<WbsItem>(entity => this.addWbsItem(this, entity), entity => this.removeWbsItem(entity));
        this.costCenters = new RepositoryById<CostCenter>(entity => this.addCostCenter(this, entity));
        this.costTypes = new RepositoryById<CostType>(entity => this.addCostType(this, entity));
        this.keyQuantityTypes = new RepositoryById<KeyQuantityType>();
        //this.costItems = new RepositoryById<CostItem>(entity => this.addEstimatingEntity(this, entity), entity => this.removeCostItem(entity));
        
        let tradeCompoundKey = [FieldPath.nameof<LabEqTradeOrPiece>("databaseId"), FieldPath.nameof<LabEqCrewOrFleet>("code")];
        this.labEqTrades = new RepositoryByKeys<LabEqTradeOrPiece>(tradeCompoundKey);
        this.labEqPieces = new RepositoryByKeys<LabEqTradeOrPiece>(tradeCompoundKey);

        let crewCompoundKey = [FieldPath.nameof<LabEqCrewOrFleet>("databaseId"), FieldPath.nameof<LabEqCrewOrFleet>("code")];
        this.labEqCrews = new RepositoryByKeys<LabEqCrewOrFleet>(crewCompoundKey);
        this.labEqFleets = new RepositoryByKeys<LabEqCrewOrFleet>(crewCompoundKey);

        let rtCompoundKey = [FieldPath.nameof<LabEqRateTable>("databaseId"), FieldPath.nameof<LabEqRateTable>("name")];
        this.labEqLaborRateTables = new RepositoryByKeys<LabEqRateTable>(rtCompoundKey);
        this.labEqEquipmentRateTables = new RepositoryByKeys<LabEqRateTable>(rtCompoundKey);

        let rtmCompoundKey = [FieldPath.nameof<LabEqRateTableMember>("rateTableId"), FieldPath.nameof<LabEqRateTableMember>("tradeId")];
        this.labEqRateTableMembers = new RepositoryByKeys<LabEqRateTableMember>(rtmCompoundKey);

        this.labEqDatabases = new RepositoryById<LabEqDatabase>();

        this.totalsPageItems = new RepositoryById<TotalsPageItem>();

        this.formulaRepository = new RepositoryById<Formula>();

        this._mapRepositories.set(EstimateItem.typeId, this.estimateItems);
        this._mapRepositories.set(TypeId.WbsType, this.wbsTypes);
        this._mapRepositories.set(TypeId.WbsItem, this.wbsItems);
        this._mapRepositories.set(TypeId.CostType, this.costTypes);
        //this._mapRepositories.set(TypeId.CostItem, this.costItems);
        this._mapRepositories.set(TypeId.CostCenter, this.costCenters);

        this._mapRepositories.set(TypeId.TotalsPageItem, this.totalsPageItems);

        //this._nextNewRecordId = 0;
        //this._estimateItemFieldInfos = null;
        this._estimateItemTotalsFieldNames = null;

        // TODO remove this when manage totals page panel is working
        // const mock = TotalsPageItem.createMockItems(this);
        // mock.forEach (tpi => this.totalsPageItems.add(tpi));

        // temp
        this._thisEstimateIsACostLibrary = false; // TODO hook this up someday

        // TODO: localize
        //this.prodUnits.push({ id: "1", name: "qty/time" });
        //this.prodUnits.push({ id: "2", name: "time/qty" });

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

    total: number;

    get unitCost(): number {
        let value = 0;
        if (this.info && this.info.projectSize) {
            value = this.total/this.info.projectSize;
        }
        return value;
    }

    netCostsByCostCode: { [costTypeCode: string]: TotalsPageItemCalculatedValue };

    public loadNetCostsFromItems() {
        this.initNetCosts();
        this.estimateItems.forEach(ei => {
            // only include normal items, estimate.estimateItems includes assembly headers!
            if (ei.isNormalItem && ei.isActive) {
                Object.keys(ei.costItemsByCode).forEach(code => {
                    const cost = ei.costItemsByCode[code];
                    if (cost /*&& ! cost.costType.isDeleted*/) { //we could have costs in an estimate associated with a deleted cost type
                        this.netCostsByCostCode[code].total += cost.totalAdjusted;
                        if (cost.costType.hasHours)
                            this.netCostsByCostCode[code].quantity += cost.quantityAdjusted;
                    }
                });
            }
        });                
    }

    public initNetCosts(toNaN = false) {
        const init = toNaN ? NaN : 0;
        this.netCostsByCostCode = {};
        this.costTypes.forEach(ct => {
            this.netCostsByCostCode[ct.code] = { total: init, quantity: init};
        });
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
    // set addItemToDbEstimate(value: AddItemToEstimate) {
    //     this._addItemToDbEstimate = value;
    // }

    // get addItemToDbEstimate(): AddItemToEstimate {
    //     return this._addItemToDbEstimate;
    // }

    // set updateToDbEstimate(value: UpdateToEstimate) {
    //     this._updateToDbEstimate = value;
    // }

    // get updateToDbEstimate(): UpdateToEstimate {
    //     return this._updateToDbEstimate;
    // }

    // UT only
    resetNextEstimateItemOrder() {
        this._estimateItemNextOrder = undefined;
    }

    public getNextEstimateItemOrder(): number {
        
        if (this._estimateItemNextOrder === undefined || this._estimateItemNextOrder < 0)
          this.setNextEstimateItemOrder(this.estimateItems);

        // catch fractional order and round up
        if (Math.floor(this._estimateItemNextOrder) < this._estimateItemNextOrder)
          this._estimateItemNextOrder = Math.floor(this._estimateItemNextOrder) + 1;

        // the value in this._estimateItemNextOrder is the next value to give to an item, not the value last given to an item
        let returnValue = this._estimateItemNextOrder;

        this._estimateItemNextOrder++;

        return returnValue;
    }

    public setNextEstimateItemOrder(estimateItems: Enumerable<EstimateItem>): void {
        if (this._estimateItemNextOrder === undefined || this._estimateItemNextOrder < 0) {
            let maxOrder = 0;
            estimateItems.forEach(ei => { 
              if (ei.order > maxOrder) 
                maxOrder = ei.order; 
            });

            this._estimateItemNextOrder = maxOrder + 1;
        }
    }

    public repairEstimateItemsOrder(items: Enumerable<EstimateItem>): EstimateItem[] {

        const repaired: EstimateItem[] = [];
        items.forEach(ei => {
            if ( ! ei.order) {
                ei.order = this.getNextEstimateItemOrder();
                repaired.push(ei);
            }
        });

        return repaired;
    }

    // if we need to create a new record, generate a guid.  If it is not a real record (like a row heading), set pseudo to true
    public getNewRecordId(pseudo: boolean = false): string {
        let id = pseudo ? "@" : "";

        id += Guid.create().toString();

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
    // public fieldWasChanged(entity: EstimatingEntity, fieldName: string, changeMethod: string) {
    //     //const userName = "Dan"; // TODO: fix

    //     let resolved = entity.resolveToUpdateableEntityAndField(entity, fieldName);
    //     if (resolved != undefined && this.updateToDbEstimate) {
    //       this.updateToDbEstimate.updateItem(entity.typeId, resolved.entity, resolved.fieldName, {}, changeMethod);
    //     }
    // }

    // get estimateItemFieldInfos(): FieldInfo[] {
    //     if (this._estimateItemFieldInfos == null)
    //         this._estimateItemFieldInfos = EstimateFieldsLoader.getEstimateItemFieldInfos(this.translation,this.getFieldInfoTemplatesByTypeId(EstimateItem.typeId), this.costTypes.getAll(), this.wbsTypes.getAll());

    //     return this._estimateItemFieldInfos;
    // }

    // set estimateItemFieldInfos(value: FieldInfo[]) {
    //     this._estimateItemFieldInfos = value;
    //     this._estimateItemTotalsFieldNames = null; // force reload
    // }

    getPopulatedCostTypes(checkOnlyHoursAndTotals = false): CostType[] {
        const costTypes: CostType[] = []
        this.costTypes.forEach(costType => {
            if (costType.costItems) {
                const costItems = costType.costItems.getAll();
                for (let index = 0; index < costItems.length; ++index) {
                    const costItem = costItems[index];
                    if (costItem) {
                        if (checkOnlyHoursAndTotals) {
                            if (costItem.totalAdjusted || (costType.hasHours && costItem.quantityAdjusted)) {
                                costTypes.push(costType);
                                break;                  
                            }
                        } else {
                            if (costItem?.isCostItemPopulated) {
                                costTypes.push(costType);
                                break;                  
                            }
                        }
                    }
                }
            }
        });

        return costTypes;
    }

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
        const fieldNames: string[] = [];

        fieldNames.push(FieldPath.nameof<EstimateItem>("total"));
        fieldNames.push(FieldPath.nameof<EstimateItem>("grossTotal"));

        this.costTypes.forEach(ct => {
            const fieldName = FieldPath.nameof<EstimateItem>("costItemsByCode");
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
    // Not in Use - Uncomment when needed and cover unit test as well
    // private isTotalsCostItemFieldName(fieldName: string) {
    //     const costItemsDot = EstimateItem.getCostItemsByCodeFieldName() + ".";
    //     if (fieldName.startsWith(costItemsDot)) {
    //         let parts = fieldName.split(".");
    //         if (parts.length > 2) {
    //             if (parts[2] == CostItem.nameof("total"))
    //                 return true;
    //         }
    //     }

    //     return false;
    // }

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


    public fromMepEstimateDto(mepEstimateDto: MEPEstimateDto) {
        if (mepEstimateDto) {
            this.name = mepEstimateDto.name;
            this.projectId = mepEstimateDto.projectId;
            if (mepEstimateDto.customPayload) {
                const payload = MEPEstimateCustomPayload.fromString(mepEstimateDto.customPayload);
                this.info.projectSize = payload.projectSize;
                this.info.projectUnit = payload.projectUnit;
                this.info.attributeWbsTypeIds = payload.attributeWbsTypeIds;
                this.info.alternateWbsTypeIds = payload.alternateWbsTypeIds;
                this.info.alternateBaseEstimateName = payload.alternateBaseEstimateName;
            }
        }
    }

    public toMepEstimateDto(mepEstimateDto: MEPEstimateDto) {
        if (mepEstimateDto) {
            mepEstimateDto.name = this.name;
            mepEstimateDto.projectId = this.projectId;
            if (mepEstimateDto.customPayload) {
                const payload = MEPEstimateCustomPayload.fromString(mepEstimateDto.customPayload);

                payload.projectSize = this.info.projectSize;
                payload.projectUnit = this.info.projectUnit;
                payload.attributeWbsTypeIds = this.info.attributeWbsTypeIds;
                payload.alternateWbsTypeIds = this.info.alternateWbsTypeIds;
                payload.alternateBaseEstimateName = this.info.alternateBaseEstimateName;
                mepEstimateDto.customPayload = payload.toString();
            }
        }
    }

    copyModified(mepEstimateDto: MEPEstimateDto) {
        this.lastModifiedBy = mepEstimateDto.estimatorName;
        this.lastModifiedOn = mepEstimateDto.modifiedDate;
        this.createdOn = mepEstimateDto.createdDate;
    }

    // Do any final sorting out of stuff after the estimate has completed loading
    estimateIsLoaded(): void {
        this.ensureDefaultCostType();
        this.ensureKeyWbsType();
        //this._estimateItemFieldInfos = null;
        this._estimateItemTotalsFieldNames = null;
    }

    private addWbsType(estimate: Estimate, wbsType: WbsType) {
        this.addEstimatingEntity(estimate, wbsType);
        wbsType.wbsItems.forEach(wbsItem => this.addEstimatingEntity(estimate, wbsItem));
    }

    private addWbsItem(estimate: Estimate, wbsItem: WbsItem) {
        this.addEstimatingEntity(estimate, wbsItem);
    }

    getWbsTypeByCode(code: string): WbsType | undefined {
        return this.wbsTypes.firstOrDefault(wt => wt.code === code);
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
            this.estimateItems.forEach(ei => ei.removeWbsItemByCode(wbsItem));//wbsItems.removeById(wbsItem.id));
        }
    }

    private addCostType(estimate: Estimate, costType: CostType) {
        this.addEstimatingEntity(estimate, costType);
        costType.getAllChildren(CostItem.typeId).forEach(costItem => costItem.estimate = costType.estimate);
    }

    private addCostCenter(estimate: Estimate, costCenter: CostCenter) {
        this.addEstimatingEntity(estimate, costCenter);
        costCenter.getAllChildren().forEach(costItem => costItem.estimate = costCenter.estimate);
    }

    getCostTypeByCode(code: string): CostType | undefined {
        const parts = code.split("@");
        code = parts[0];
        const costType = this.costTypes.firstOrDefault(ct => ct.code === code);
        return costType;
    }
    /*
    getCostCenterByCode(code: string): CostCenter | undefined {
        return this.costCenters.firstOrDefault(cc => cc.code == code);
    }
    */
    // private addCostItem(estimate: Estimate, costItem: CostItem) {
    //     this.addEstimatingEntity(estimate, costItem);
    // }
    //Not In Use - Uncomment when needed and cover unit test as well
    // private removeCostItem(costItem: CostItem): void {
    //     if (costItem.costType && costItem.costType.costItems) {
    //         costItem.costType.costItems.removeById(costItem.id);
    //         if (costItem.estimateItem)
    //             costItem.estimateItem.removeCostItemByCode(costItem);
    //     }
    // }

    public getDefaultCostType(): CostType | undefined {
        return this.costTypes.firstOrDefault(ct => ct.isDefaultType);
    }

    public getKeyWbsType(): WbsType | undefined {
        return this.wbsTypes.firstOrDefault(wbsType => wbsType.isKeyType);
    }

    public get keyWbsTypeFieldName(): string {
        if (this._keyWbsTypeFieldName) {
            return this._keyWbsTypeFieldName;
        }

        const wbsType = this.getKeyWbsType();
        if (wbsType) {
            const wbsItemsDot = EstimateItem.nameof("wbsItemsByCode") + ".";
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
        let costTypeMakeDefault: CostType | undefined;
        //let costTypes = this.getCostTypesAsArray();
        let count = 0;
        let last: CostType | undefined;

        this.costTypes.forEach(costType => {
            //++count;
            if (costType.isDefaultType) {
                ++count;
                last = costType;
            }
        });

        if (count === 1)
            return true;

        if (count > 1) {
            this.costTypes.forEach(costType => { if (costType !== last) costType.isDefaultType = false; });
            return false;
        }

        // OK, none were default

        // pick the first one that is not rate-based (so avoid labor, equip, material)
        this.costTypes.forEach(costType => {
            if (! costType.hasRate)
                costTypeMakeDefault = costType;
        });

        const length = this.costTypes.length;

        // if we did not find one, then just pick the last one
        if (costTypeMakeDefault === undefined && length > 0)
            costTypeMakeDefault = this.costTypes.getAll()[length - 1];

        if (costTypeMakeDefault)
            costTypeMakeDefault.isDefaultType = true;

        return false;
    }

    // Go through the wbs types and ensure that one (and only one) of them is marked as default.  Return false if
    // if that was not the case and fixes had to be made
    ensureKeyWbsType(): boolean {
        let wbsTypeMakeDefault: WbsType | undefined;
        const wbsTypes = this.wbsTypes.getAll();
        let count = 0;
        let first: WbsType | undefined;

        wbsTypes.forEach(wbsType => {
            if (wbsType.isKeyType) {
                ++count;
                if (first === undefined)
                    first = wbsType;
            }
        });

        if (count === 1)
            return true;

        if (count > 1) {
            wbsTypes.forEach(wbsType => { if (wbsType !== first) wbsType.isKeyType = false; });
            return false;
        }

        // pick the bottom level of the first hierarchy found
        wbsTypes.forEach(wbsType => {
            if (!wbsTypeMakeDefault) {
                const hasChildWbsType = wbsTypes.firstOrDefault(wt => wt.parentWbsType === wbsType);

                if (!hasChildWbsType && wbsType.parentWbsType)
                    wbsTypeMakeDefault = wbsType;
            }
        });


        if (wbsTypeMakeDefault)
            wbsTypeMakeDefault.isKeyType = true;

        return false;
    }

    public getAllChildren(recTypeId: string): { id: string }[] {
        // TODO: remove this temp code
        if (recTypeId === TypeId.TotalsPageRowItem) {
            this.totalsPageRowItems = TotalsPageRowItem.generateFromEstimate(this);
            return this.totalsPageRowItems;
        }

        const rep = this.getRepositoryByTypeId(recTypeId);
        if (rep) {
            const all = rep.getAll();
            return all;
        }

        return [];
    }

    get estimateItemsMustBeUnique(): boolean {
        return this._thisEstimateIsACostLibrary;
    }

    // use id tuples (which came from SQL) to connect WbsItems and EstItems.
    connectWbsItemsToMockEstimateItems(wbsLinks: WbsLink[]) {//, wbsItemsOpt?: object) {
        let lastEstimateItem: EstimateItem | undefined;
        let lastWbsItem: WbsItem | undefined;

        for (const wbsLink of wbsLinks) {
            if (lastEstimateItem === undefined || wbsLink.itemId !== lastEstimateItem.id) {
                const foundEstimateItem = this.estimateItems.getById(wbsLink.itemId);
                if (foundEstimateItem) {
                    lastEstimateItem = foundEstimateItem;
                } else
                    continue;
            }

            const estimateItem = lastEstimateItem;

            if (lastWbsItem === undefined || wbsLink.wbsItemId !== lastWbsItem.id) {
                //let foundWbsItem = wbsItemsOpt ? wbsItemsOpt[this.idToKey(wbsLink.wbsId)] : this.getWbsItemById(wbsLink.wbsId);
                const foundWbsItem = this.wbsItems.getById(wbsLink.wbsItemId);
                if (foundWbsItem) {
                    lastWbsItem = foundWbsItem;
                } else
                    continue;
            }

            const wbsItem = lastWbsItem;

            if (estimateItem && wbsItem) {
                estimateItem.updateWbsItemByCode(wbsItem);
            }
        }

        const timeStart = Date.now();

        // Make sure all estimateItems are hooked up to all wbsTypes, including parentWbsItems.
        // If not attach to unassigned wbsitem for each wbsType

        const wbsTypes = this.wbsTypes.getAll();
        const estimateItems = this.estimateItems.getAll();

        estimateItems.forEach(estimateItem => {
            let wbsItems = estimateItem.getWbsItemsAsArray();
            let changed = false;

            wbsItems.forEach(wbsItem => {
                while (wbsItem.parentWbsItem && wbsItems.indexOf(wbsItem.parentWbsItem) < 0 && wbsItem.parentWbsItem.wbsType) {
                    estimateItem.updateWbsItemByCode(wbsItem.parentWbsItem);
                    wbsItem = wbsItem.parentWbsItem;
                    changed = true;
                }
            });

            if (changed)
                wbsItems = estimateItem.getWbsItemsAsArray();

            if (wbsItems.length !== wbsTypes.length) {
                const wbsTypesMissing: WbsType[] = [];
                wbsTypes.forEach(wbsType => {
                    const found = wbsItems.firstOrDefault(wbsItem => wbsType.id === wbsItem.wbsTypeId);
                    if (!found)
                        wbsTypesMissing.push(wbsType);
                });

                wbsTypesMissing.forEach(wbsType => {
                    const unassignedWbsItem = wbsType.unassignedWbsItem;
                    if (unassignedWbsItem)
                        estimateItem.updateWbsItemByCode(unassignedWbsItem);
                });
            }
        });

        const timeEnd = Date.now();
        const secondsPassed = ((timeEnd - timeStart) / 1000);
        //console.log("wired up unassignned wbsItems to estimateitems in " + secondsPassed + " seconds.");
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

    connectCostItemsToMockEstimateItems() {
        this.costTypes.forEach(costType => {
            let estimateItem: EstimateItem;
            costType.costItems.forEach(costItem => {
                //if (costItem.itemId) {
                    estimateItem = this.estimateItems.getById(costItem.itemId);

                    if (estimateItem) {
                        //if (!this.isCostLibrary)
                            this.connectCostItemToEstimateItem(costItem, estimateItem);
                        /*else {
                            if (!costItem.costCenterId)
                                this.connectCostItemToEstimateItem(costItem, estimateItem);
                            else {
                                //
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
                                //
                            }
                        }*/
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
        // should not include footer here
        if (estimateItem.isAssemblyFooter)
            return;
        
        // for now, only parent/child relationship is assembly members
        if (estimateItem.parentItemId) {
            const parent = this.estimateItems.getById(estimateItem.parentItemId);
            if (parent) {
              if (!parent.childItems) 
                  parent.childItems = [];
              //Added below condition to avoid duplicate entries - MEPTW-2658
              if (parent.childItems.indexOf(estimateItem) === -1) 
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
        if (costItem.costType !== undefined) {
            costItem.costType.costItems.removeById(costItem.id);
            const code = costItem.costType.code;
            if (code) {
                if (costItem.estimateItem !== undefined &&
                    costItem.estimateItem.costItemsByCode[code] !== undefined) {
                    delete costItem.estimateItem.costItemsByCode[code];
                }
            }
        }
    }

    deleteWbsItem(wbsItem: WbsItem) {
        wbsItem.isDeleted = true;
        if (wbsItem.wbsType !== undefined) {
            wbsItem.wbsType.wbsItems.removeById(wbsItem.id);
            const code = wbsItem.wbsType.code;
            if (code)
                this.estimateItems.forEach(ei => {
                  ei.removeWbsItemByCode(wbsItem);
                  //if (ei.wbsItemsAsArray !== undefined && ei.wbsItemsAsArray[code] !== undefined)
                    //    delete ei.wbsItemsAsArray[code];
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
            estimateItem.getWbsItemsAsArray().forEach(wbsItem => {
                wbsItem.total += estimateItem.total;
            });
        });
    }

    totalizeWbsItem(wbsType: WbsType): void {
        const estimateItems = this.estimateItems.getAll();
        const wbsItems = wbsType.wbsItems.getAll();

        wbsItems.forEach(wbsItem => wbsItem.total = 0);

        for (const estimateItem of estimateItems) {
            for (const wbsItem of wbsItems) {
                wbsItem.total += estimateItem.total;
            }
        }
    }

    public getEstRecByTypeAndId(recTypeId: string, itemId: string): {id: string} | undefined {
        let entity: {id: string} | undefined;

        if (recTypeId === TypeId.TotalsPageRowItem) {
            const items = TotalsPageRowItem.generateFromEstimate(this);
            return items.firstOrDefault(i => i.id === itemId);
        }

        const rep = this.getRepositoryByTypeId(recTypeId);

        if (rep)
            entity = rep.getById(itemId);

        return entity;
    }

    public removeEstRecByTypeAndId(recTypeId: string, id: string): boolean {
        let foundAndRemoved = false;

        if (recTypeId === TypeId.TotalsPageRowItem) {
            return false;
        }
        
        const rep = this.getRepositoryByTypeId(recTypeId);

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
        const typeId = params.typeId;
        if (typeId === EstimateItem.typeId) {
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
        const estimate = this;

        estimate.wbsTypes.forEach(wbsType => {
            // if (wbsType.isJobCostCategoryType)
            //     wbsTypeJobCostCategory = wbsType;

            wbsType.wbsItems.forEach(wbsItem => {
                wbsItem.clearWbsItemTotal();
            });
        });

        estimate.estimateItems?.forEach(item => {
            //let wbsItems = item.getWbsItemsAsArray();
            item.getWbsItemsAsArray().forEach(wbsItem => {
                wbsItem.total += item.total;
                //if (wbsItem.quantity)
                //    wbsItem.unitCost = wbsItem.total / wbsItem.quantity;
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
        const estimate = this;
        //let wbsItems = item.getWbsItemsAsArray();

        item.getWbsItemsAsArray().forEach(wbsItem => {
            wbsItem.total += totalDelta;
            //if (wbsItem.quantity)
            //    wbsItem.unitCost = wbsItem.total / wbsItem.quantity;
        });

        const costItems = item.getCostItemsAsArray();

        costItems.forEach(costItem => {
            if (costItem.jobCostCategoryWbsItem && costItem.costType && costTypeDeltas) {
                const wbsItem = costItem.jobCostCategoryWbsItem;
                const code = costItem.costType.code;
                if (costTypeDeltas[code]) {
                    const costTypeTotalDelta = Undefined.toValue(costTypeDeltas[code].total, 0);
                    if (costTypeTotalDelta) {
                        wbsItem.addToWbsItemCostTypeTotals(code, costTypeTotalDelta);
                    }
                }
            }
        });
    }

    public getRepositoryByTypeId(typeId: string): RepositoryById<{ id: string }> | undefined {
        const estimate = this;
        const rep = this._mapRepositories.get(typeId);
        if  ( ! rep)
            TwineException.logException("type " + typeId + " does not have a repository")

        return rep;
    }

    // public getFieldInfoTemplatesByTypeId(typeId: string): TemplateFieldInfo[] | undefined {
    //     let templates = this.estimateFieldInfoTemplates.get(typeId);

    //     return templates;
    // }
}


export interface LabEqTradeOrPiece {
  id: string;
  databaseId: string;
  code: string;
  name: string; 
}

export interface LabEqCrewOrFleet {
  id: string;
  databaseId: string;
  code: string;
  name: string; 
  crewMembers: {
    quantity: number, 
    tradeId: string;
  }[];
}

export interface LabEqRateTableBaseColumn {
  id: string;
  name: string;
}

export interface LabEqRateTable {
  id: string;
  databaseId: string;
  name: string; 
  baseRateColumns: LabEqRateTableBaseColumn[];
}

export interface LabEqRateTableMember {
  id: string;
  rateTableId: string;
  tradeId: string;
  memberBaseRates: {
    totalRate: number;
  }[];
}

export interface LabEqDatabase {
  id: string;
  name: string; 
  type: LabEqType;
}

