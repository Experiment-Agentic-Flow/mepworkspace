import { ConditionInfo, ChangeMethod } from  "@hcworkspace/ecui/utils-common-model";
import { Estimate } from "./Estimate";
import { EstimatingEntity } from "./TwineRec";
import { TypeId } from "./TypeId";
import { TotalsPageItemDto } from '../data/totalspageitemdto';
import { TranslocoService } from "@jsverse/transloco";
import { Guid } from 'guid-typescript';
import { EstimateDataAccess } from "../services/EstimateDataAccess";
import { ViewConditionInfo } from "@hcworkspace/ecui/ui-common";
import { nameof } from "@hcworkspace/ecui/utils-common";

export enum TotalsPageItemType {
    Markup = 0,
    Subtotal = 1,
    Spacer = 2,
    NetCosts = 3,
    GrandTotal = 4
}

export enum MarkupCalcType {
    Percent = 0,
    PerHour = 1,
    LumpSum = 2,
    MarginPercent = 3,
    PercentStepped = 4,  // future for bonds
}

export class PercentStep {
    public plateau: number;
    public percent: number;
  }

// this is an item that exists for displaying the totals page views
// It does not actually get stored anywhere.
// When we want to display the TotalsPage, we need to build an array of
// these items from the list of active markups and subtotals
// 


export class TotalsPageItemCalculatedValue {
    public total: number;
    public quantity: number;
    
    constructor(total = 0, quantity = 0) {
        this.total = total;
        this.quantity = quantity;
    }
}

export class TotalsPageItemBase extends EstimatingEntity {
    public name: string;
    public value: number;
    public type: TotalsPageItemType;
    public rowType: number; // TODO: Delete this field
    public calcType: MarkupCalcType;
    public tag: string;
    public active: boolean;
    public allocatable: boolean;
    public applyToOnlyTaxableItems: boolean;
    public excludeFromReports: boolean;
    public compoundingSubtotal: boolean;
    //public percentSteps: PercentStep[]; // someday, if we support bonds
    public restrictToCostTypes: string[]; // array of costTypeCodes
    public applyToMarkupsAndTotals: string[]; // array of Ids for markups/subtotals
    public conditions: ConditionInfo[];
    public colorItemText: string;
    public colorItemBkgd: string;
    public lastModifiedOn: Date;
    public lastModifiedBy: string;
    public lastModifiedById: string;
    public createdOn: Date;
    public createdBy: string;
    public createdById: string;
}

export class TotalsPageItem extends TotalsPageItemBase {
    static typeId = TypeId.TotalsPageItem;
    static nameof = (name: keyof TotalsPageItem) => name;
    //static netCostId = "50b0097a-ffaf-4421-a206-fca5640b303d";
    //static grandTotalId = "2a2c86d2-dbb5-460a-b7b2-d5348cf4bcff";
    static constraints = {
        name: { maxLength: 300 },
        tag: { maxLength: 30 },
    };

    constructor(estimateOrEstimateId: string | Estimate, id: string, name?: string, type?: TotalsPageItemType, calcType?: MarkupCalcType, value?: number, costTypeCodes?: string[]) {
        super(estimateOrEstimateId, TypeId.TotalsPageItem, id);
        const estimateId = this.estimateId;
        // fill in all the fields with defaults
        this.fromDto({} as TotalsPageItemDto);
        
        // put these back
        this.estimateId = estimateId;
        this.id = id;
        this.typeId = TypeId.TotalsPageItem;

        // continue
        this.name = name ?? "";
        this.value = value ?? 0;
        this.type = type ?? TotalsPageItemType.Markup;
        this.calcType = calcType ?? MarkupCalcType.Percent;
        this.restrictToCostTypes = costTypeCodes ?? [];
        this.active = true;
        this.allocatable = this.type === TotalsPageItemType.Markup;
        this.initFromEstimate();
        this.applyToMarkupsAndTotals = [];
    }
    
    public calculatedTotals: TotalsPageItemCalculatedValue;
    public calculatedTotalsByCostTypeCode:  { [costTypeCode: string]: TotalsPageItemCalculatedValue };

    // DEV: Anyway to get rid of them?
    private static defaultTotalsPageItem: TotalsPageItem;
    private static defaultTotalsPageItemObject: object;

    // We maintain a default record has all basic fields (number, boolean, string, Date) assigned with a default value and
    // also a record that contains only the basic fields (be they properties or actual field)).
    // In C#, properties of a class are enumerable, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultObject to get a list of field names.

    private static setUpTotalsPageItemDefaults() {
        const defaultEstimatingEntity = EstimatingEntity.defaultRecord();
        const defaultRec = { ...defaultEstimatingEntity } as TotalsPageItem;
        const defaultObject = {};
        Object.assign(defaultObject, EstimatingEntity.defaultObject());

        Object.setPrototypeOf(defaultRec, TotalsPageItem.prototype);

        defaultObject[TotalsPageItem.nameof("id")] = "";
        defaultObject[TotalsPageItem.nameof("order")] = "";
        defaultObject[TotalsPageItem.nameof("estimateId")] = "";

        defaultObject[TotalsPageItem.nameof("name")] = "";
        defaultObject[TotalsPageItem.nameof("value")] = 0;

        defaultObject[TotalsPageItem.nameof("type")] = 0;
        defaultObject[TotalsPageItem.nameof("calcType")] = 0;

        defaultObject[TotalsPageItem.nameof("tag")] = "";
        defaultObject[TotalsPageItem.nameof("active")] = false;
        defaultObject[TotalsPageItem.nameof("allocatable")] = false;
        defaultObject[TotalsPageItem.nameof("excludeFromReports")] = false;
        defaultObject[TotalsPageItem.nameof("applyToOnlyTaxableItems")] = false;
        defaultObject[TotalsPageItem.nameof("compoundingSubtotal")] = false;        
        defaultObject[TotalsPageItem.nameof("restrictToCostTypes")] = [];
        defaultObject[TotalsPageItem.nameof("applyToMarkupsAndTotals")] = [];
        defaultObject[TotalsPageItem.nameof("conditions")] = [];
        defaultObject[TotalsPageItem.nameof("colorItemText")] = "";
        defaultObject[TotalsPageItem.nameof("colorItemBkgd")] = "";
        defaultObject[TotalsPageItem.nameof("order")] = 0;
        defaultObject[TotalsPageItem.nameof("isDeleted")] = false;
        defaultObject[TotalsPageItem.nameof("createdOn")] = new Date();
        defaultObject[TotalsPageItem.nameof("lastModifiedOn")] = new Date();
        defaultObject[TotalsPageItem.nameof("lastModifiedBy")] = "";
        defaultObject[TotalsPageItem.nameof("lastModifiedById")] = "";
        defaultObject[TotalsPageItem.nameof("createdBy")] = "";
        defaultObject[TotalsPageItem.nameof("createdById")] = "";

        Object.assign(defaultRec, defaultObject);
        TotalsPageItem.defaultTotalsPageItem = defaultRec;
        TotalsPageItem.defaultTotalsPageItemObject = defaultObject;
    }

    // UT only
    static resetDefaults() {
        TotalsPageItem.defaultTotalsPageItem = undefined;
        TotalsPageItem.defaultTotalsPageItemObject = undefined;
    }

    static defaultRecord(): TotalsPageItem {
        if (TotalsPageItem.defaultTotalsPageItem === undefined)
            TotalsPageItem.setUpTotalsPageItemDefaults();

        return TotalsPageItem.defaultTotalsPageItem;
    }

    static defaultObject(): object {
        if (TotalsPageItem.defaultTotalsPageItemObject === undefined)
            TotalsPageItem.setUpTotalsPageItemDefaults();

        return TotalsPageItem.defaultTotalsPageItemObject;
    }

    static defaultObjectKeys(): string[] {
        if (TotalsPageItem.defaultTotalsPageItemObject === undefined)
            TotalsPageItem.setUpTotalsPageItemDefaults();
      
        return Object.keys(TotalsPageItem.defaultObject());
    }
  
    defaultObjectKeys(): string[] {
        return TotalsPageItem.defaultObjectKeys();
    }

    static deepCopy(source: any): any {
        return Array.isArray(source)
        ? source.map(item => this.deepCopy(item))
        : source instanceof Date
        ? new Date(source.getTime())
        : source && typeof source === 'object'
        ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
           Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
           o[prop] = this.deepCopy(source[prop]);
           return o;
           }, Object.create(Object.getPrototypeOf(source)))
        : source;
    }

    public clone(copyTo?: TotalsPageItem): TotalsPageItem {
      const copyFrom = this;

      if ( ! copyTo)
        copyTo = new TotalsPageItem(copyFrom.estimate, copyFrom.id);
  
      Object.assign(copyTo, copyFrom);

      if (copyFrom.conditions) {
        const conditions = TotalsPageItem.deepCopy(copyFrom.conditions);
        copyTo.conditions = [];
        conditions.forEach(elem => {
            const condition = new ViewConditionInfo(TypeId.EstimateItem, elem.fieldName, elem.fieldDisplayName, elem.dataType);
            Object.assign(condition, elem);
            copyTo.conditions.push(condition);
        });
      }

      if (copyFrom.restrictToCostTypes)
          copyTo.restrictToCostTypes = [...copyFrom.restrictToCostTypes];

      if (copyFrom.applyToMarkupsAndTotals)
          copyTo.applyToMarkupsAndTotals = [...copyFrom.applyToMarkupsAndTotals];

      if (copyFrom.calculatedTotals)
        copyTo.calculatedTotals = TotalsPageItem.deepCopy(copyFrom.calculatedTotals);

      if (copyFrom.calculatedTotalsByCostTypeCode)
        copyTo.calculatedTotalsByCostTypeCode = TotalsPageItem.deepCopy(copyFrom.calculatedTotalsByCostTypeCode);

      return copyTo;
    }

    public initFromEstimate(): void {
        if (this.estimate) {
            // we already have removed unused deleted cost types fro estimate.costTypes  
            const costTypes = this.estimate.costTypes.getAll();
            const costTypeCodes = costTypes.map(ct => ct.code);
            this.clearCalculatedTotals(costTypeCodes);
        }
    }

    public clearCalculatedTotals(costTypeCodes: string[], setToNaN = false): void {
        const emptyValue = setToNaN ? NaN : 0; 
        if (this.isSubtotal || this.isMarkup) {
            // if the data is here, zero it.
            // if it is not, create it (will be zero by default)
            if ( ! this.calculatedTotals)
                this.calculatedTotals = new TotalsPageItemCalculatedValue();
            else {
                this.calculatedTotals.total = emptyValue;
                this.calculatedTotals.quantity = emptyValue;
            }

            // if the data is not here, add it
            if ( ! this.calculatedTotalsByCostTypeCode)
                this.calculatedTotalsByCostTypeCode = {};

            costTypeCodes.forEach(ctc => { 
                // if the data is here, zero it.
                // if it is not, create it (will be zero by default)
                if ( ! this.calculatedTotalsByCostTypeCode[ctc])
                    this.calculatedTotalsByCostTypeCode[ctc] = new TotalsPageItemCalculatedValue();
                else {
                    this.calculatedTotalsByCostTypeCode[ctc].total = emptyValue;
                    this.calculatedTotalsByCostTypeCode[ctc].quantity = emptyValue;
                }
            });        
        }
    }

    static loadItemsIntoEstimate(estimate: Estimate, totalsPageItemDtos: TotalsPageItemDto[], costTypeCodes: string[], estimateDataAccess: EstimateDataAccess, translation: TranslocoService) {
        const totalsPageItems = totalsPageItemDtos ? totalsPageItemDtos.map(dto => TotalsPageItem.fromDto(dto)) : [];
        const totalsPageItemsHaveOrder = totalsPageItems.any(tpi => tpi.order !== 0);
        
        if (totalsPageItemsHaveOrder)
            totalsPageItems.sort((a, b) => a.order - b.order)
        else {
            let order = 1;
            totalsPageItems.forEach(tpi => tpi.order = order++);
        }

        estimate.totalsPageItems.clear(); 
        let netCost = totalsPageItems.firstOrDefault(tpi => tpi.isNetCosts);
        let grandTotal = totalsPageItems.firstOrDefault(tpi => tpi.isGrandTotal);
        const oldNetCost = totalsPageItems.firstOrDefault(tpi => tpi.type == TotalsPageItemType.Subtotal && tpi.name === "Net Costs");
        const oldGrandTotal = totalsPageItems.firstOrDefault(tpi => tpi.type == TotalsPageItemType.Subtotal && tpi.name === "Grand Total");

        if (oldNetCost) { 
            estimateDataAccess.deleteItem(TotalsPageItem.typeId, oldNetCost, ChangeMethod.Initialize);
            totalsPageItems.remove(oldNetCost);
        }
        if (oldGrandTotal) { 
            estimateDataAccess.deleteItem(TotalsPageItem.typeId, oldGrandTotal, ChangeMethod.Initialize);
            totalsPageItems.remove(oldGrandTotal);
        }

        if (totalsPageItems.length === 0) {
            let order = 1;
            totalsPageItems.push(TotalsPageItem.createNetCostItem(estimate, translation));                
            totalsPageItems.push(TotalsPageItem.createGrandTotalItem(estimate, translation)); 
            totalsPageItems.forEach(tpi => { 
                tpi.order = order++; 
                tpi.estimate = estimate; 
                estimateDataAccess.addItem(TotalsPageItem.typeId, tpi, ChangeMethod.Initialize);
            });
        } else {
            if ( ! netCost) {
                netCost = TotalsPageItem.createNetCostItem(estimate, translation);
                netCost.order = totalsPageItems[0].order/2;
                netCost.estimate = estimate
                estimateDataAccess.addItem(TotalsPageItem.typeId, netCost, ChangeMethod.Initialize);

                totalsPageItems.push(netCost);
                totalsPageItems.sort((a, b) => a.order - b.order);
            }

            if ( ! grandTotal) {
                grandTotal = TotalsPageItem.createGrandTotalItem(estimate, translation);
                let order = 2;
                totalsPageItems.forEach(tpi => { 
                    if (order < tpi.order) 
                        order = tpi.order + 1;
                });
                
                grandTotal.order = order;
                grandTotal.estimate = estimate

                estimateDataAccess.addItem(TotalsPageItem.typeId, netCost, ChangeMethod.Initialize);
                totalsPageItems.push(grandTotal);
            }
        }
    
        totalsPageItems.forEach(tpi => { 
            tpi.estimate = estimate;
            tpi.clearCalculatedTotals(costTypeCodes);
            if(tpi.isGrandTotal) {
               tpi.order = totalsPageItems.length;
            }
            estimate.totalsPageItems.add(tpi); 
        });
    }

    public static createNetCostItem(estimate:Estimate, translation: TranslocoService): TotalsPageItem {
        const item = new TotalsPageItem(estimate, Guid.create().toString(), "Net Costs", TotalsPageItemType.NetCosts);

        const name = translation.translate('estimates.estimate.manageTotalsPage.defaultNetCostsName');

        if (name)
            item.name = name;
        
        item.order = 1;
        return item;
    }

    public static createGrandTotalItem(estimate:Estimate, translation: TranslocoService): TotalsPageItem {
        const item = new TotalsPageItem(estimate, Guid.create().toString(), "Grand Total", TotalsPageItemType.GrandTotal);

        const name = translation.translate('estimates.estimate.manageTotalsPage.defaultGrandTotalName');

        if (name)
            item.name = name;

        item.order = 2;
        return item;
    }

    static fromDto(dto: TotalsPageItemDto): TotalsPageItem {
        const totalsPageItem = new TotalsPageItem(dto.estimateId,dto.id,dto.name);
        totalsPageItem.fromDto(dto);
        return totalsPageItem;
    }

    static toDto(totalsPageItem:TotalsPageItem): TotalsPageItemDto {
        return totalsPageItem.toDto();
    }

    fixMisalignedDtoFieldName(fieldName: string): string {
        let dtoFieldName = fieldName;
        // TODO: fix misaligned names in the service
        if (fieldName === nameof<TotalsPageItem>("lastModifiedOn")) {
            dtoFieldName = nameof<TotalsPageItemDto>("lastModified");
        } else if (fieldName === nameof<TotalsPageItem>("createdOn")) {
            dtoFieldName = nameof<TotalsPageItemDto>("created");
        }
        
        return fieldName;
    }

    fromDto(dto: TotalsPageItemDto, sparse: boolean = false): void {
        const defaultTotalsPageItem = TotalsPageItem.defaultRecord();
        const defaultTotalsPageItemKeys = this.defaultObjectKeys();

        defaultTotalsPageItemKeys.forEach(key => {
            let keyDto = this.fixMisalignedDtoFieldName(key);

            if (dto[keyDto] != undefined)
                this[key] = dto[keyDto];
            else if (!sparse)
                this[key] = defaultTotalsPageItem[key];
        });

        if ( ! Array.isArray(this.applyToMarkupsAndTotals))
            this.applyToMarkupsAndTotals = [];
        else if (this.applyToMarkupsAndTotals.length && this.applyToMarkupsAndTotals[0] == undefined)
            this.applyToMarkupsAndTotals = [];


        this.conditions = [];
        if (dto.conditions && Array.isArray(dto.conditions)) {
            dto.conditions.forEach(elem => {
                const fromJSON = JSON.parse(elem) as ConditionInfo;
                const condition = new ViewConditionInfo(TypeId.EstimateItem, fromJSON.fieldName, fromJSON.fieldDisplayName, fromJSON.dataType);
                Object.assign(condition, fromJSON);
                this.conditions.push(condition);
            });
        }
    }

    toDto(sparse: boolean = false): TotalsPageItemDto {
        const dto: TotalsPageItemDto = {} as TotalsPageItemDto;
        const defaultTotalsPageItem = TotalsPageItem.defaultRecord();
        const defaultTotalsPageItemKeys = this.defaultObjectKeys();

        defaultTotalsPageItemKeys.forEach(key => {
            let keyDto = this.fixMisalignedDtoFieldName(key);

            if (this[key] !== undefined)
                dto[keyDto] = this[key];
            else if (!sparse)
                dto[keyDto] = defaultTotalsPageItem[key];
        });

        if ( ! Array.isArray(this.applyToMarkupsAndTotals))
            dto[TotalsPageItem.nameof("applyToMarkupsAndTotals")] = [];
        else if (this.applyToMarkupsAndTotals.length && this.applyToMarkupsAndTotals[0] == undefined)
            dto[TotalsPageItem.nameof("applyToMarkupsAndTotals")] = [];

        dto.conditions = [];
        if (this.conditions && Array.isArray(this.conditions)) {
            this.conditions.forEach(condition =>
                dto.conditions.push( JSON.stringify(condition)));
        }

        return dto;
    }

    static getPropertyPathsFromObject(values: object): string[] {
      const fieldNames: string[] = [];

      Object.keys(values).forEach(key => {
        let value = values[key];
        if (Array.isArray(value))
          fieldNames.push(key);            
        else {
          if (typeof value !== "object" || value instanceof Date)
            fieldNames.push(key);
        }
      });

      return fieldNames;
    }


    get isNetCosts(): boolean { return this.type === TotalsPageItemType.NetCosts; };
    get isGrandTotal(): boolean { return this.type === TotalsPageItemType.GrandTotal; };
    get isSpacer(): boolean { return this.type === TotalsPageItemType.Spacer; };
    get isSubtotal(): boolean { return this.type === TotalsPageItemType.Subtotal || this.type === TotalsPageItemType.NetCosts || this.type === TotalsPageItemType.GrandTotal; }  
    get isMarkup(): boolean { return this.type === TotalsPageItemType.Markup;}
    get isPercentMarkup(): boolean { return this.isMarkup && this.calcType === MarkupCalcType.Percent; }
    get isPerHourMarkup(): boolean { return this.isMarkup && this.calcType === MarkupCalcType.PerHour; }
    get isMarginPercentMarkup(): boolean { return this.isMarkup && this.calcType === MarkupCalcType.MarginPercent; }
    get isLumpSumMarkup(): boolean { return this.isMarkup && this.calcType === MarkupCalcType.LumpSum; }
}

