//TODO: Import should start with @hcworkspace/ecui/
//import { CostItem as EstimateCostItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';

//import { Cost as CLCost } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Subject } from 'rxjs';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { TypeId } from 'libs/ecui/shared/estimates/feature/src/lib/data/TypeId';
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { Enumerable } from '@hcworkspace/ecui/utils-common';

export class GrandCostItem {
  public displayNameUnitCost: string;
  public displayNameTotal: string;
  public totalUnitCost: number;
  public total: number;
  public costCenter: CostCenter;
}

export interface CostItem {
  unitCost: number;
  costType: { id: string; code: string; name: string; order: number };
  //total: number;
}

// these interfaces help bridge between the estimate classes and the cost library classes

export interface WbsType {
  id: string;
  code: string;
  name: string;
  order: number;
  wbsHierarchy: WbsHierarchy;
  wbsItems: Enumerable<WbsItem>;
  isJobCostCategory: boolean;
  isOnline: boolean;
  isDefault: boolean;
  wbsTypeClient: WbsTypeClients;
  clientId: string;
  parentWbsType?: WbsType;
}

export interface WbsItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  isUnassignedWbsItem: boolean;  
  keyQuantityType: string;  
  wbsType: WbsType;
  parentWbsItem?: WbsItem;
}

export interface WbsHierarchy {
  id: string;
  code: string;
  name: string;
  isOnline: boolean;
  wbsTypeClient: WbsTypeClients;
  clientId: string;
  wbsTypes: Enumerable<WbsType>;
}

// this is an interface that should implement the collections that are in a LibraryVM
export interface ItemRowCollections {
  wbsTypes: WbsType[];
  wbsHierarchies: WbsHierarchy[];
  costCenters: CostCenter[];
  systemCostTypes: CostType[];
  keyQuantityTypes: KeyQuantityType[];
  labEqDbs: LabEqDbDto[];  
  labEqCrews: LabEqCrewDto[];  
  labEqFleets: LabEqCrewDto[];  
  labEqLaborRateTables: LabEqRateTableDto[];  
  labEqEquipmentRateTables: LabEqRateTableDto[];  
  formulas: Formula[];
  units: UnitWithCode[];
}

export interface Item {
  id: string;
  code: string;
  formulaId: string;
  takeoffUnit: string;
  keyQuantityType: string;
  description: string;
  memo:string;
  imageId: string;
  imageName: string;
  isTaxable: boolean;
  partNumber: string;
  costItemsByCode: { [costTypeCode: string]: CostItem };
  wbsItemsByCode: { [wbsTypeCode: string]: WbsItem };
}

// this object is used by the updated$ observables to communicate changes
export class ItemUpdate<T> {
  item: T;
  fieldName: string;
  // feel free to add any new properties that needs to be communicated as updated
}

export class RecalcedChanges {
    fieldName: string; // this is the field that was changed to cause the changes
    values: object;
}

export class ItemRow {

  public get description() { return this.item.description}
  public get code() { return this.item.code; }
  public get takeoffUnit() { return this.item.takeoffUnit; }
  public costTypesText: string; // this is a cached copy of the cost types text that has been calculated from the cost data
  public costTypesIcons: string[]; // this is a cached copy of the cost types icons that has been calculated from the cost data
  
  focused = false;
  public item: Item;
  private _costItems: CostItem[];
  private _wbsItems: WbsItem[];
  private _grandCostItems: GrandCostItem[];
  public isNewlyAdded = false;
  public pendingDelete = false;
  public memo: string;
  public typeId = TypeId.CostLibraryItem;

  public jobCostCategoryWbsItems: WbsItem[];
  //public keyQuantityTypes: KeyQuantityType[];
  //public wbsTypes: WbsType[];
  //public costTypes: CostType[];
  //public formulas: FormulaDto[];
  //public costCenters: CostCenter[];
  private _showTheseCostCenters: CostCenter[] = [];
  private _showTheseWbsTypes: WbsType[] = [];
  public errorIds: string[] = []; // when a control goes into an error state (e.g. the field is too long) then we add the id of the of the control here
  public get hasErrors(): boolean {
    return this.errorIds && this.errorIds.length > 0;
  }
  public collections: ItemRowCollections;
  //public isExpanded: boolean;  // not stored here anymore, you have to get this info from the component somehow.  We have good reasons for this!
  public isSelected = false;
  public itemUpdatedSubject = new Subject<ItemUpdate<Item>>();
  public itemUpdated$ = this.itemUpdatedSubject.asObservable();
  public costItemUpdatedSubject = new Subject<ItemUpdate<CostItem>>();
  public costItemUpdated$ = this.costItemUpdatedSubject.asObservable();
  public grandCostItemUpdatedSubject = new Subject<ItemUpdate<GrandCostItem>>();
  public grandCostItemUpdated$ = this.grandCostItemUpdatedSubject.asObservable();
  private nameof = <T>(name: keyof T) => name;

  get isNewRow(): boolean {
      return this.item && this.item.code === undefined;
  }

  constructor(item: Item, collections: ItemRowCollections, jobCostCategoryWbsItems: {id: string, code: string, name: string, unit: string, isUnassignedWbsItem: boolean, keyQuantityType: string, wbsType: WbsType, parentWbsItem?: WbsItem}[]) {
    this.item = item;
    //this.costItems = [];
    //this.grandCostItems = [];
    this.collections = collections;

    // TODO: rather then pass these separately as @Inputs, easier to just pu them here
    this.jobCostCategoryWbsItems = jobCostCategoryWbsItems;
    //this.keyQuantityTypes = collections ? collections.keyQuantityTypes : [];
    //this.formulas = collections.formulas;
    //this.costCenters = costCenters;
    this.memo = item.memo;
    if (this.collections && this.collections.costCenters && this.collections.costCenters.length > 0) {
      this._showTheseCostCenters = this._showTheseCostCenters.concat(this.collections.costCenters);
    }
  }

  get id(): string {
    let id = '';
    if (this.item && this.item.id) id = this.item.id;

    //console.log("asked for id of item:" + id);
    return id;
  }

  onFocus() {
    this.isSelected = true;
  }

  onFocusOut() {
    this.isSelected = false;
  }

  // lazy load these
  public get costItems(): CostItem[] {
    if (!this._costItems) {
      this.loadItemRowCostItems();
    }

    return this._costItems;
  }

  // lazy load these
  public get grandCostItems(): GrandCostItem[] {
    if (!this._grandCostItems) {
      this.loadItemRowGrandCostItems();
    }

    return this._grandCostItems;
  }

  // let the item row know it needs to recalc the grand unit cost
    public costItemUpdated(costItem: CostItem, recalcedChanges: RecalcedChanges) {
        Object.keys(recalcedChanges.values).forEach(key => {
            // don't update the field the user just updated
            if (key !== recalcedChanges.fieldName)
                this.costItemUpdatedSubject.next({ item: costItem, fieldName: key });
        });

        this.updateGrandCostItems(costItem);
    }

    public updateGrandCostItems(costItem: CostItem) {

        this.grandCostItems.forEach(gci => {
        const costCenter = this.getCostCenterFromCostItem(costItem);
        if (costCenter === gci.costCenter) {
            const costItems = this.costItems.filter(ci => this.getCostCenterFromCostItem(ci) === gci.costCenter);
            const originalUnitCost = gci.totalUnitCost;
            const originalTotal = gci.total;
            gci.totalUnitCost = 0;
            gci.total = 0;
            costItems.forEach(ci => {
              if (ci) {
                if (ci["unitCostAdjusted"]) {
                  //this is an estimate cost item
                  gci.totalUnitCost += ci["unitCostAdjusted"];

                  if (ci["totalAdjusted"])
                      gci.total += ci["totalAdjusted"];
                }
                else {
                  //this is either an estimate cost item or a cost library cost item
                  if (ci.unitCost)
                    gci.totalUnitCost += ci.unitCost;
                }
              }
            });

            if (originalUnitCost !== gci.totalUnitCost)
                this.grandCostItemUpdatedSubject.next({ item: gci, fieldName: this.nameof<GrandCostItem>('totalUnitCost') });

            if (originalTotal !== gci.total)
                this.grandCostItemUpdatedSubject.next({ item: gci, fieldName: this.nameof<GrandCostItem>('total') });
        }
      });
    }

  public itemUpdated(fieldName?: string) {
    // TODO: refactor to support non-field changes more explicitly.
    // There is no fieldname in the case of selecting or deselecting item cost types
    // but we still need to update the grand totals in this case.

    //if (!fieldName) {
      this.costItems.forEach(costItem => {
        this.costItemUpdated(costItem, { fieldName: "", values: {}});
        this.updateGrandCostItems(costItem);
      });
    //}

    this.itemUpdatedSubject.next({ item: this.item, fieldName: fieldName ? fieldName : '' });
  }

  // lazy load these
  public get wbsItems(): WbsItem[] {
    if (!this._wbsItems) {
      this.loadItemRowWbsItems();
    }

    return this._wbsItems;
  }

  public createGrandCostItem(costCenter?: CostCenter): GrandCostItem {
    const gci = new GrandCostItem();
    gci.totalUnitCost = 0;
    gci.total = 0;
    gci.costCenter = costCenter;
    gci.displayNameUnitCost = 'Unit Cost'; // these get localized
    gci.displayNameTotal = "Total"; // these get localized

    //const costs = this.getCostItemsObject();

    if (this.item.costItemsByCode) {
      Object.keys(this.item.costItemsByCode).forEach(key => {
        const costItem = this.item.costItemsByCode[key];
        if (costItem) {
          if (costItem['unitCostAdjusted']) {
            //this is an estimate cost item
            gci.totalUnitCost += costItem['unitCostAdjusted'];

            if (costItem['totalAdjusted'])
              gci.total += costItem['totalAdjusted'];
          } else {
            //this is either an estimate or cost library cost item
            if (!costCenter) {
              gci.totalUnitCost += costItem.unitCost;
            } else if (this.getCostCenterFromCostItem(costItem) === costCenter) {
              if(costItem.unitCost != undefined)
              gci.totalUnitCost += costItem.unitCost;
            }
          }
        }
      });
    }

    return gci;
  }

  addCostCenterToShow(costCenter: CostCenter) {
    this._showTheseCostCenters.push(costCenter);
  }

  // pass in an array of costCenters to limit what the item row displays
  showTheseCostCenters(costCenters: CostCenter[] | undefined) {
    if (costCenters) {
      this._showTheseCostCenters = costCenters;
    }

    this.loadItemRowCostItems();
    this.loadItemRowGrandCostItems();
  }

  // pass in an array of wbsTypes (or undefined) to limit what the item row displays
  showTheseWbsTypes(wbsTypes: WbsType[] | undefined) {
    this._showTheseWbsTypes = wbsTypes;

    this.loadItemRowWbsItems();
  }

  // getCostItemsObject(): { [costTypeCode: string]: CostItem } {
  //     let costs: { [costTypeCode: string]: CostItem } = {};
  //     if (this.item) {
  //         // TODO: must find a way to resolve this without circular dependency
  //         // if (this.item instanceof EstimateItem)
  //         //     costs = this.item.costItemsByCode;
  //         // else if (this.item instanceof CostLibraryItem)
  //         //     costs = this.item.costs;
  //         // else {
  //             const estimateItemCostItemsKey = "costItemsByCode";//FieldPath.nameof<EstimateItem>('costItemsByCode');
  //             const costlibraryItemCostItemsKey = "costs";//FieldPath.nameof<CostLibraryItem>('costs');
  //             if (this.item[estimateItemCostItemsKey]) {
  //                 costs = this.item[estimateItemCostItemsKey];
  //             } else if (this.item[costlibraryItemCostItemsKey]) {
  //                 costs = this.item[costlibraryItemCostItemsKey];
  //             }
  //         //}
  //     }

  //     return costs;
  // }

  deleteFromCostItemsObject(costTypeCode: string): void {
      //const costs = this.getCostItemsObject();
      if (this.item && this.item.costItemsByCode) {
          if (this.item.costItemsByCode[costTypeCode])
              delete this.item.costItemsByCode[costTypeCode];
      }
  }
/*
  getWbsItemsObject(): { [wbsTypeCode: string]: WbsItem } {
      let wbses: { [wbsTypeCode: string]: WbsItem } = {};
      if (this.item) {
          // TODO: must find a way to resolve this without circular dependency
          // if (this.item instanceof EstimateItem)
          //     wbses = this.item.wbsItemsByCode as any; // TODO: resolve this
          // else if (this.item instanceof CostLibraryItem)
          //     wbses = this.item.wbses;
          // else {
              const estimateItemWbsItemsKey = "wbsItemsByCode";//FieldPath.nameof<EstimateItem>('wbsItemsByCode');
              const costlibraryItemWbsItemsKey = "wbses";//FieldPath.nameof<CostLibraryItem>('wbses');

              if (this.item[estimateItemWbsItemsKey]) {
                  wbses = this.item[estimateItemWbsItemsKey];
              } else if (this.item[costlibraryItemWbsItemsKey]) {
                  wbses = this.item[costlibraryItemWbsItemsKey];
              }
          //}
      }

      return wbses;
  }
*/
  getCostCenterFromCostItem(costItem: CostItem): CostCenter {
    //return costItem instanceof CLCost ? costItem.costCenter : undefined;
    return costItem["costCenter"] ?? undefined;
  }

  loadItemRowCostItems(costItemsLoadFrom?: CostItem[]) {
    if (costItemsLoadFrom === undefined) {
      costItemsLoadFrom = [];
      //const costs = this.getCostItemsObject();

      if (this.item && this.item.costItemsByCode) {
        const keys = Object.keys(this.item.costItemsByCode);
        if (keys.length) {
          keys.forEach(costTypeCode => {
            const costItem = this.item.costItemsByCode[costTypeCode];
            if (costItem) {
              costItemsLoadFrom.push(costItem);
            }
          });
        }
      }
    }
    this._costItems = [];

    costItemsLoadFrom.forEach(ci => {
      let show = true;
      const costCenter = this.getCostCenterFromCostItem(ci);

      if (costCenter && this._showTheseCostCenters) {
        // tslint:disable-next-line: triple-equals
        show = this._showTheseCostCenters.firstOrDefault(cc => cc.id === costCenter.id) != undefined;
      }

      if (show) {
        this._costItems.push(ci);
      }
    });

    // we want to sort the costItems by costCenter order (if there are costCenters) then costType order
    // we are not assuming that the order fields are filled in, someday we can be sure they will be
    this._costItems.sort((ci1, ci2) => {
      let ci1Order = 0;
      let ci2Order = 0;
      const ci1CostCenter = this.getCostCenterFromCostItem(ci1);
      const ci2CostCenter = this.getCostCenterFromCostItem(ci2);

      if (ci1CostCenter && ci1CostCenter.order) ci1Order = ci1CostCenter.order;

      if (ci2CostCenter && ci2CostCenter.order) {
        ci2Order = ci2CostCenter.order;
      }

      if (ci1Order === ci2Order) {
        const ci1CostType = ci1.costType;
        const ci2CostType = ci2.costType;
        ci1Order = 0;
        ci2Order = 0;

        if (ci1CostType && ci1CostType.order) ci1Order = ci1CostType.order;

        if (ci2CostType && ci2CostType.order) {
          ci2Order = ci2CostType.order;
        }
      }

      return ci1Order - ci2Order;
    });
  }

  loadItemRowGrandCostItems(grandCostItemsLoadFrom?: GrandCostItem[]) {
    const costCenters = this.collections.costCenters;
    if (grandCostItemsLoadFrom === undefined) {
      grandCostItemsLoadFrom = [];
      if (costCenters && costCenters.length) {
        costCenters.forEach(cc => {
          grandCostItemsLoadFrom.push(this.createGrandCostItem(cc));
        });
      } else {
        grandCostItemsLoadFrom.push(this.createGrandCostItem());
      }
    }

    if (this._grandCostItems === undefined) this._grandCostItems = [];
    else this._grandCostItems.clear();

    grandCostItemsLoadFrom.forEach(gci => {
      let show = true;
      if (gci.costCenter && this._showTheseCostCenters)
        // tslint:disable-next-line: triple-equals
        show = this._showTheseCostCenters.firstOrDefault(cc => cc.id === gci.costCenter.id) != undefined;

      if (show) this._grandCostItems.push(gci);
    });

    // we want to sort the grandCostItems by costCenter order
    this._grandCostItems.sort((gci1, gci2) => {
      let gci1Order = 0;
      let gci2Order = 0;

      if (gci1.costCenter && gci1.costCenter.order) gci1Order = gci1.costCenter.order;

      if (gci2.costCenter && gci2.costCenter.order) {
        gci2Order = gci2.costCenter.order;
      }

      return gci1Order - gci2Order;
    });
  }

  loadItemRowWbsItems(wbsItemsLoadFrom?: WbsItem[]) {
    if (wbsItemsLoadFrom === undefined) {
      wbsItemsLoadFrom = [];
      //const wbses = this.getWbsItemsObject();
      if (this.item && this.item.wbsItemsByCode) {
        Object.keys(this.item.wbsItemsByCode).forEach(key => {
          const wbsItem = this.item.wbsItemsByCode[key] as WbsItem;  
          wbsItemsLoadFrom.push(wbsItem);
        });
      }
    }

    if (!this._wbsItems) this._wbsItems = [];
    else this._wbsItems.clear();

    wbsItemsLoadFrom.forEach(wi => {
      let show = true;
      if (this._showTheseWbsTypes)
        // tslint:disable-next-line: triple-equals
        show = this._showTheseWbsTypes.firstOrDefault(wt => wt.id === wi.wbsType.id) != undefined;

      if (show) this.wbsItems.push(wi);
    });

    this.wbsItems.sort((wi1, wi2) => {
      let wi1Order = 0;
      let wi2Order = 0;
      const wi1WbsType = wi1.wbsType;
      const wi2WbsType = wi2.wbsType;

      if (wi1WbsType && wi1WbsType.order) wi1Order = wi1WbsType.order;

      if (wi2WbsType && wi2WbsType.order) {
        wi2Order = wi2WbsType.order;
      }

      return wi1Order - wi2Order;
    });
  }
}
