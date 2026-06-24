import { FormatParse } from '@hcworkspace/ecui/utils-common';
import { TotalsPageItem, TotalsPageItemType } from '../../../data/totalspageitem';
import { CostType } from '../../../data/cost-type';

// this class is for editing the TotalsPageItem and it contains properties specifically
// for displaying data in the Table component.  We have these properties because
// we want a very specific display for the different types of table rows
export class TotalsPageEditItem {
  get id(): string {
    return this.totalsPageItem ? this.totalsPageItem.id : '';
  }
  public totalsPageItem: TotalsPageItem;
  public typeDisplay: string;

  constructor(totalsPageItem?: TotalsPageItem, costTypes?: CostType[], typeDisplay?: string) {
    this.typeDisplay = typeDisplay ?? '';
    this.totalsPageItem = totalsPageItem ?? new TotalsPageItem('', '');
    this.setupCostTypeDisplay(costTypes);
  }

  public get name(): string {
    return this.totalsPageItem.name;
  }

  public set name(value: string) {
    this.totalsPageItem.name = value;
  }

  public get order(): number {
    return this.totalsPageItem.order;
  }

  public get type(): TotalsPageItemType {
    return this.totalsPageItem.type;
  }

  //to display in column
  public get activeColumnDisplay(): boolean {
    return this.totalsPageItem.active;
  }

  //to display in column
  public get nameColumnDisplay(): string {
    return this.totalsPageItem.name;
  }

  //to display in column
  public get typeColumnDisplay(): string {
    return this.typeDisplay;
  }

  //to display in column
  public get valueColumnDisplay(): number {
    return this.totalsPageItem.value;
  }

  //to display in column
  public get costTypeColumnDisplay(): string {
    return this._costTypeColumnDisplay;
  }

  private _costTypeColumnDisplay = '';

  // call this when user changes settings
  public setupCostTypeDisplay(costTypes: { code: string; name: string }[]) {
    this._costTypeColumnDisplay = '';
    //let costTypes: CostType[] = [];
    if (this.totalsPageItem.isMarkup || this.totalsPageItem.isSubtotal) {
      const costTypeNames = [];
      if (this.totalsPageItem.restrictToCostTypes) {
        this.totalsPageItem.restrictToCostTypes.forEach((costTypeCode) => {
          let costType = costTypes.find((ct) => ct.code === costTypeCode);
          if (costType) {
            costTypeNames.push(costType.name);
          }
        });

        if (costTypeNames.length) {
          this._costTypeColumnDisplay = costTypeNames.join(', ');
        } else {
          this._costTypeColumnDisplay = '';
        }
      }
    }
  }

  static nameToSearchEntry(tpei: TotalsPageEditItem, totalsPageItemList: TotalsPageEditItem[]): string {
    const indexString = FormatParse.getFormattedNumberText(totalsPageItemList.indexOf(tpei) + 1, '');
    const indexMaxString = FormatParse.getFormattedNumberText(totalsPageItemList.length, '');
    let padding = indexMaxString.length - indexString.length;
    let name = '';
    while (padding--) {
      name += ' ';
    }

    name += indexString + ' ' + tpei.totalsPageItem.name;
    return name;
  }
}
