import { ViewGroupRec, ViewRecGroupType, ViewSortInfo } from '@hcworkspace/ecui/ui-common';
import { ChangeMethod, FieldInfo, ValueToText } from '@hcworkspace/ecui/utils-common-model';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';
import { Estimate } from './estimate';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemCalculatedValue, TotalsPageItemType } from './totalspageitem';
import { EstimatingEntity } from './estimating-entity';
import { TypeId } from './TypeId';
import { Guid } from 'guid-typescript';

export enum TotalsPageRowItemType {
  Markup = 0,
  Subtotal = 1,
  Spacer = 2,
  NetCosts = 3,
  GrandTotal = 4,

  // these are for diplaying Ledger, they are run-time only
  LedgerCostType = 10,
  LedgerSpacer = 11,

  // these are for diplaying Tablular, they are run-time only
  TabularSpacer = 20,
  TabularHours = 21,
  TabularPercentOfNetCosts = 22,
  TabularNetCostsPerUnit = 23,
  TabularPercentOfGrandCosts = 24,
  TabularGrandCostsPerUnit = 25,

  // these are for diplaying Summary Table, they are run-time only
  WbsTableEntry = 30,
}

// this is an item that exists for displaying the totals page views
// It does not actually get stored anywhere.
// When we want to display the TotalsPage, we need to build an array of
// these items from the list of active markups and subtotals
//

export class TotalsPageItemValueToTextMaps {
  static readonly calcType: ValueToText[] = [
    {
      value: MarkupCalcType.Percent,
      text: 'Percent',
      translationKey: 'estimates.estimate.manageTotalsPage.typeLabels.percent',
    },
    {
      value: MarkupCalcType.PerHour,
      text: 'Per Hour',
      translationKey: 'estimates.estimate.manageTotalsPage.typeLabels.perHour',
    },
    {
      value: MarkupCalcType.LumpSum,
      text: 'Lump Sum',
      translationKey: 'estimates.estimate.manageTotalsPage.typeLabels.lumpSum',
    },
    {
      value: MarkupCalcType.MarginPercent,
      text: 'Margin Percent',
      translationKey: 'estimates.estimate.manageTotalsPage.typeLabels.margin',
    },
  ];
}

export class TotalsPageRowItem extends EstimatingEntity {
  static costTypeFieldPath =
    FieldPath.nameof<TotalsPageRowItem>('calculatedTotalsByCostTypeCode') +
    '.*.' +
    FieldPath.nameof<TotalsPageItemCalculatedValue>('total');
  static totalFieldPath =
    FieldPath.nameof<TotalsPageRowItem>('calculatedTotals') +
    '.' +
    FieldPath.nameof<TotalsPageItemCalculatedValue>('total');

  excludeFromReports: boolean = false;

  totalsPageItem: TotalsPageItem;

  constructor(estimateOrEstimateId: string | Estimate, id: string, name?: string) {
    //}, percent?: number, calculatedTotal?: number) {
    super(estimateOrEstimateId, TypeId.TotalsPageRowItem, id);
    this.name = name;
    this.percent = 0; //percent ?? 0;
    this.calculatedTotals = new TotalsPageItemCalculatedValue();
    this.calculatedTotalsByCostTypeCode = {};
    this.tag = '';
  }

  static typeId = TypeId.TotalsPageRowItem;
  static nameof = (name: keyof TotalsPageRowItem) => name;
  static typeDisplayName = 'Totals Page Item'; // nomenclature

  private _name: string;
  get name(): string {
    return this.totalsPageItem ? this.totalsPageItem.name : this._name;
  }
  set name(value: string) {
    if (this.totalsPageItem) {
      this.totalsPageItem.name = value;
    } else {
      this._name = value;
    }
  }

  //private _percent: number;
  get percent(): number {
    return this.totalsPageItem && (this.totalsPageItem.isPercentMarkup || this.totalsPageItem.isMarginPercentMarkup)
      ? this.totalsPageItem.value
      : 0;
  }
  set percent(value: number) {
    if (this.totalsPageItem && (this.totalsPageItem.isPercentMarkup || this.totalsPageItem.isMarginPercentMarkup)) {
      this.totalsPageItem.value = value;
    }
  }

  private _value: number;
  get value(): number {
    return this.totalsPageItem ? this.totalsPageItem.value : this._value;
  }
  set value(value: number) {
    if (this.totalsPageItem) {
      this.totalsPageItem.value = value;
    } else {
      this._value = value;
    }
  }

  private _tag: string;
  get tag(): string {
    return this.totalsPageItem ? this.totalsPageItem.tag : this._tag;
  }
  set tag(value: string) {
    if (this.totalsPageItem) {
      this.totalsPageItem.tag = value;
    } else {
      this._tag = value;
    }
  }

  //public idOfTotalsPageItem : string;
  public type: TotalsPageRowItemType;
  //public calcType: MarkupCalcType;
  private _calcType: MarkupCalcType;
  get calcType(): MarkupCalcType {
    return this.totalsPageItem ? this.totalsPageItem.calcType : this._calcType;
  }
  set calcType(value: MarkupCalcType) {
    if (this.totalsPageItem) {
      this.totalsPageItem.calcType = value;
    } else {
      this._calcType = value;
    }
  }

  public costTypeCode: string; // for type == TotalsPageRowItemType.CostType
  public calculatedTotals: TotalsPageItemCalculatedValue;
  public calculatedTotalsByCostTypeCode: { [costTypeCode: string]: TotalsPageItemCalculatedValue };

  get isNetCosts(): boolean {
    return this.type === TotalsPageRowItemType.NetCosts;
  }
  get isGrandTotal(): boolean {
    return this.type === TotalsPageRowItemType.GrandTotal;
  }
  get isCostTypeTotal(): boolean {
    return this.type === TotalsPageRowItemType.LedgerCostType;
  }
  get isMarkup(): boolean {
    return this.type === TotalsPageRowItemType.Markup;
  }
  get isSubtotal(): boolean {
    return this.type === TotalsPageRowItemType.Subtotal;
  }
  get isSpacer(): boolean {
    return this.type === TotalsPageRowItemType.Spacer;
  }
  get isLedgerSpacer(): boolean {
    return this.type === TotalsPageRowItemType.LedgerSpacer;
  }
  get isTabularSpacer(): boolean {
    return this.type === TotalsPageRowItemType.TabularSpacer;
  }
  get isPercentMarkup(): boolean {
    return this.isMarkup && this.calcType === MarkupCalcType.Percent;
  }
  get isPerHourMarkup(): boolean {
    return this.isMarkup && this.calcType === MarkupCalcType.PerHour;
  }
  get isMarginPercentMarkup(): boolean {
    return this.isMarkup && this.calcType === MarkupCalcType.MarginPercent;
  }

  public static categorizeTotalsPageItemFields(fields: FieldInfo[]): DisplayCategory[] {
    const displayCategories: DisplayCategory[] = [];
    let category: DisplayCategory;
    let members: FieldInfo[];

    // remove any id fields (user should not see them), unless you want to do some testing in dev
    // if (environment.env !== "dev")
    members = fields.filter((f) => !(f.fieldName === 'id' || f.fieldName.endsWith('Id')));
    // else
    //   members = fields;

    category = new DisplayCategory('', '', members);
    displayCategories.push(category);

    displayCategories.forEach((dc) => {
      dc.memberNameProperty = FieldPath.nameof<FieldInfo>('fieldDisplayName');
      dc.memberKeyProperty = FieldPath.nameof<FieldInfo>('fieldName');
    });

    return displayCategories;
  }

  // this returns an item that can be run through JSON.stringify.  Also, JSON.stringify
  // looks for this function on an object and call this function to get an alternat object to stringify.
  // So this is a general routine that can be used, but also allows you to just call JSON.stringify(totalPageRowItem)
  public toJSON(): object {
    const json = new TotalsPageRowItem(this.estimate, this.id);
    Object.assign(json, this);
    json.estimate = undefined;
    if (this.totalsPageItem) {
      json.totalsPageItem = new TotalsPageItem(this.estimate, this.id);
      Object.assign(json.totalsPageItem, this.totalsPageItem);
      json.totalsPageItem.estimate = undefined;
    }

    return json;
  }

  public clone(copyTo?: TotalsPageRowItem): TotalsPageRowItem {
    const copyFrom = this;

    if (!copyTo) {
      copyTo = new TotalsPageRowItem(copyFrom.estimate, copyFrom.id);
    }

    Object.assign(copyTo, copyFrom);

    if (copyFrom.totalsPageItem) {
      const totalsPageItem = new TotalsPageItem(copyFrom.totalsPageItem.estimate, copyFrom.totalsPageItem.id);
      Object.assign(totalsPageItem, copyFrom.totalsPageItem);
      copyTo.totalsPageItem = totalsPageItem;
      copyTo.calculatedTotals = totalsPageItem.calculatedTotals;
      copyTo.calculatedTotalsByCostTypeCode = totalsPageItem.calculatedTotalsByCostTypeCode;
    }
    return copyTo;
  }

  public recordDeleteAllowed(changeMethod: ChangeMethod): boolean {
    return this.isMarkup || this.isSpacer || this.isSubtotal;
  }

  public fieldChangeAllowed(fieldName: string, changeMethod: ChangeMethod): boolean {
    let allowed = false;

    if (fieldName === TotalsPageRowItem.nameof('percent')) {
      allowed = this.isPercentMarkup || this.isMarginPercentMarkup;
    } else if (fieldName === TotalsPageRowItem.nameof('name')) {
      if (this.id !== '') {
        allowed = this.isMarkup || this.isSubtotal || this.isSpacer;
      }
    } else if (fieldName === TotalsPageRowItem.nameof('tag')) {
      allowed = this.isMarkup;
    }

    return allowed;
  }

  public canCopyCell(fieldName: string): boolean {
    let allowed = false;

    if (this.isSubtotal || this.isSpacer) {
      if (fieldName === TotalsPageRowItem.nameof('name')) {
        allowed = true;
      }
    } else if (this.isNetCosts || this.isGrandTotal) {
      allowed = false;
    } else {
      if (
        fieldName === TotalsPageRowItem.nameof('name') ||
        fieldName === TotalsPageRowItem.nameof('tag') ||
        fieldName === 'percent'
      ) {
        allowed = true;
      }
    }

    return allowed;
  }

  public static fieldChangeAllowed(entity: EstimatingEntity, fieldName: string, changeMethod: ChangeMethod): boolean {
    if (entity instanceof TotalsPageRowItem) {
      const totalsPageItem = entity as TotalsPageRowItem;
      return totalsPageItem.fieldChangeAllowed(fieldName, changeMethod);
    }

    return true;
  }

  public getFieldValue(fieldName: string): any {
    let value = FieldPath.getValueFromPropertyPath(this, fieldName);

    switch (this.type) {
      case TotalsPageRowItemType.TabularNetCostsPerUnit:
      case TotalsPageRowItemType.TabularGrandCostsPerUnit: {
        if (
          FieldPath.matchPartialPaths(fieldName, TotalsPageRowItem.costTypeFieldPath) ||
          fieldName === TotalsPageRowItem.totalFieldPath
        ) {
          const projectQuantity = this.estimate.estimateInfo.sections?.jobEstimate?.jobSize ?? 0;
          return projectQuantity ? (value ?? 0) / projectQuantity : 0;
        }

        break;
      }

      case TotalsPageRowItemType.TabularPercentOfNetCosts: {
        if (
          FieldPath.matchPartialPaths(fieldName, TotalsPageRowItem.costTypeFieldPath) ||
          fieldName === TotalsPageRowItem.totalFieldPath
        ) {
          const netCosts = this.estimate.netCosts?.total ?? 0;
          return netCosts ? (100 * (value ?? 0)) / netCosts : 0;
        }

        break;
      }

      case TotalsPageRowItemType.TabularPercentOfGrandCosts: {
        if (
          FieldPath.matchPartialPaths(fieldName, TotalsPageRowItem.costTypeFieldPath) ||
          fieldName === TotalsPageRowItem.totalFieldPath
        ) {
          const grandTotal = this.estimate.total ?? 0;
          return grandTotal ? (100 * (value ?? 0)) / grandTotal : 0;
        }

        break;
      }

      case TotalsPageRowItemType.TabularHours: {
        if (
          FieldPath.matchPartialPaths(fieldName, TotalsPageRowItem.costTypeFieldPath) ||
          fieldName === TotalsPageRowItem.totalFieldPath
        ) {
          fieldName = fieldName.substring(
            0,
            fieldName.length - FieldPath.nameof<TotalsPageItemCalculatedValue>('total').length
          );
          fieldName += FieldPath.nameof<TotalsPageItemCalculatedValue>('quantity');
          return FieldPath.getValueFromPropertyPath(this, fieldName);
        }
        break;
      }
    }

    return value;
  }

  public static getFieldValue(entity: EstimatingEntity, fieldName: string): boolean {
    if (entity) {
      const totalsPageItem = entity as TotalsPageRowItem;
      return totalsPageItem.getFieldValue(fieldName);
    }

    return undefined;
  }

  public static setFieldValueTo(estimateItem: TotalsPageRowItem, fieldName: string, value: any): any {
    return FieldPath.setValueFromPropertyPath(estimateItem, fieldName, value);
  }

  // we build all rows, for both tabular and ledger style, and let nonViewInfoConditions on the tabular or ledger views filter out the rows not needed
  public static generateFromEstimate(estimate: Estimate): TotalsPageRowItem[] {
    const totalsPageRowItems: TotalsPageRowItem[] = [];
    let netCostsSum = 0;
    const allCostTypes = [...estimate.costTypes.getAll()];

    allCostTypes.sort((a, b) => a.order - b.order);
    estimate.loadNetCostsFromItems();

    let totalsPageRowItem: TotalsPageRowItem;
    // allCostTypes includes deleted-but-used cost types, at the end of the list
    allCostTypes.forEach((ct) => {
      totalsPageRowItem = new TotalsPageRowItem(estimate, ct.id, ct.name);
      totalsPageRowItem.calculatedTotals.total = estimate.netCostsByCostCode[ct.code].total;
      totalsPageRowItem.calculatedTotals.quantity = estimate.netCostsByCostCode[ct.code].quantity;
      totalsPageRowItem.type = TotalsPageRowItemType.LedgerCostType;
      totalsPageRowItem.costTypeCode = ct.code;
      netCostsSum += totalsPageRowItem.calculatedTotals.total;
      totalsPageRowItems.push(totalsPageRowItem);
    });

    // add a blank row after categories
    totalsPageRowItem = new TotalsPageRowItem(estimate, '', '');
    totalsPageRowItem.type = TotalsPageRowItemType.LedgerSpacer;
    totalsPageRowItems.push(totalsPageRowItem);

    // get Markup and Subtotal rows
    const items = estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));

    for (const totalsPageItem of items) {
      if (totalsPageItem.isNetCosts || totalsPageItem.isGrandTotal || totalsPageItem.active) {
        const totalsPageRowItem = new TotalsPageRowItem(estimate, totalsPageItem.id, totalsPageItem.name);
        totalsPageRowItem.totalsPageItem = totalsPageItem;
        totalsPageRowItem.excludeFromReports = totalsPageItem.excludeFromReports;

        //totalsPageRowItem.idOfTotalsPageItem = totalsPageItem.id;
        if (totalsPageItem.isNetCosts) {
          totalsPageItem.calculatedTotals = estimate.netCosts;
          totalsPageItem.calculatedTotalsByCostTypeCode = estimate.netCostsByCostCode;
          totalsPageRowItem.type = TotalsPageRowItemType.NetCosts;
          totalsPageRowItem.calculatedTotals = totalsPageItem.calculatedTotals;
          totalsPageRowItem.calculatedTotalsByCostTypeCode = totalsPageItem.calculatedTotalsByCostTypeCode;
        } else if (totalsPageItem.type === TotalsPageItemType.Subtotal) {
          totalsPageRowItem.type = TotalsPageRowItemType.Subtotal;
          totalsPageRowItem.calculatedTotals = totalsPageItem.calculatedTotals;
          totalsPageRowItem.calculatedTotalsByCostTypeCode = totalsPageItem.calculatedTotalsByCostTypeCode;
        } else if (totalsPageItem.type === TotalsPageItemType.GrandTotal) {
          totalsPageRowItem.type = TotalsPageRowItemType.GrandTotal;
          totalsPageRowItem.calculatedTotals = totalsPageItem.calculatedTotals;
          totalsPageRowItem.calculatedTotalsByCostTypeCode = totalsPageItem.calculatedTotalsByCostTypeCode;
        } else if (totalsPageItem.type === TotalsPageItemType.Markup) {
          totalsPageRowItem.type = TotalsPageRowItemType.Markup;
          totalsPageRowItem.calcType = totalsPageItem.calcType;
          totalsPageRowItem.calculatedTotals = totalsPageItem.calculatedTotals;
          totalsPageRowItem.calculatedTotalsByCostTypeCode = totalsPageItem.calculatedTotalsByCostTypeCode;
          totalsPageRowItem.value = totalsPageItem.value;
          totalsPageRowItem.tag = totalsPageItem.tag;

          if (totalsPageRowItem.calcType === MarkupCalcType.Percent) {
            totalsPageRowItem.percent = totalsPageItem.value;
          }
          /* TODO: Uncomment if needed
                    else if (totalsPageRowItem.calcType === MarkupCalcType.LumpSum) {
                        // maybe calculate an effective percent?
                    } else if (totalsPageRowItem.calcType === MarkupCalcType.PerHour) {
                        // maybe calculate an effective percent?
                    } else if (totalsPageRowItem.calcType === MarkupCalcType.MarginPercent) {
                        // maybe calculate an effective percent?
                    }*/
        } else {
          totalsPageRowItem.type = TotalsPageRowItemType.Spacer;
        }

        totalsPageRowItems.push(totalsPageRowItem);
      }

      // if we just inserted the net costs row, we can work on these rows that are based off the net costs
      if (totalsPageRowItems.length && totalsPageRowItems.last().type === TotalsPageRowItemType.NetCosts) {
        const totalsPageRowItemNetCosts = totalsPageRowItems.pop();
        const totalsPageRowItemPercentNet = TotalsPageRowItem.createTablularRowItem(
          estimate,
          TotalsPageRowItemType.TabularPercentOfNetCosts,
          totalsPageRowItemNetCosts
        );
        const totalsPageRowItemHours = TotalsPageRowItem.createTablularRowItem(
          estimate,
          TotalsPageRowItemType.TabularHours,
          totalsPageRowItemNetCosts
        );
        const totalsPageRowItemNetCostsPerUnit = TotalsPageRowItem.createTablularRowItem(
          estimate,
          TotalsPageRowItemType.TabularNetCostsPerUnit,
          totalsPageRowItemNetCosts
        );
        const items = [
          totalsPageRowItemNetCosts,
          totalsPageRowItemPercentNet,
          totalsPageRowItemHours,
          totalsPageRowItemNetCostsPerUnit,
        ];

        // this data will be configurable via the side panel in the future - for now we will just show these 4 rows in this order
        const itemOrder = [
          TotalsPageRowItemType.NetCosts,
          TotalsPageRowItemType.TabularPercentOfNetCosts,
          TotalsPageRowItemType.TabularNetCostsPerUnit,
          TotalsPageRowItemType.TabularHours,
        ];

        for (let type of itemOrder) {
          const item = items.find((item) => item.type === type);
          if (item) {
            totalsPageRowItems.push(item);
          }
        }
      }

      // if we just inserted the grand total row, add these after it
      if (totalsPageRowItems.length && totalsPageRowItems.last().type === TotalsPageRowItemType.GrandTotal) {
        const totalsPageRowItemGrandCosts = totalsPageRowItems.pop();
        const totalsPageRowItemPercentGrand = TotalsPageRowItem.createTablularRowItem(
          estimate,
          TotalsPageRowItemType.TabularPercentOfGrandCosts,
          totalsPageRowItemGrandCosts
        );
        const totalsPageRowItemGrandCostsPerUnit = TotalsPageRowItem.createTablularRowItem(
          estimate,
          TotalsPageRowItemType.TabularGrandCostsPerUnit,
          totalsPageRowItemGrandCosts
        );
        const items = [totalsPageRowItemGrandCosts, totalsPageRowItemPercentGrand, totalsPageRowItemGrandCostsPerUnit];

        // this data will be configurable via the side panel in the future - for now we will just show these 3 rows in this order
        const itemOrder = [
          TotalsPageRowItemType.GrandTotal,
          TotalsPageRowItemType.TabularPercentOfGrandCosts,
          TotalsPageRowItemType.TabularGrandCostsPerUnit,
        ];

        for (let type of itemOrder) {
          const item = items.find((item) => item.type === type);
          if (item) {
            totalsPageRowItems.push(item);
          }
        }
      }
    }

    let order = 1;
    totalsPageRowItems.forEach((tpi) => (tpi.order = order++));

    return totalsPageRowItems;
  }

  static createTablularRowItem(
    estimate: Estimate,
    type: TotalsPageRowItemType,
    copyCosts: TotalsPageRowItem
  ): TotalsPageRowItem {
    const name = TotalsPageRowItemType[type];
    const id = Guid.create().toString();
    const totalsPageRowItem = new TotalsPageRowItem(estimate, id, name);
    totalsPageRowItem.type = type;
    totalsPageRowItem.calculatedTotals = copyCosts.calculatedTotals;
    totalsPageRowItem.calculatedTotalsByCostTypeCode = copyCosts.calculatedTotalsByCostTypeCode;

    totalsPageRowItem.totalsPageItem = new TotalsPageItem(estimate, id, name);
    return totalsPageRowItem;
  }
}
