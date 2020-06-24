import { Cost as CostItem } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { CostType } from "libs/twine-libraries/src/lib/models/viewmodel/costtype";
import { CostCenter } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { Wbs as WbsItem } from "@hcworkspace/work-breakdown-structures";
import { WbsType } from "@hcworkspace/work-breakdown-structures";
import { Item } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { Subject } from "rxjs";
import { UnitDto } from "@hcworkspace/twine-persist";

export class GrandCostItem {
    public displayNameUnitCost: string;
    public displayNameTotal: string;
    public unitCost: number;
    public total: number;
    public costCenter: CostCenter;
}

// this is an interface that should implement the collections that are in a LibraryVM
export interface ItemRowCollections {
    wbsTypes: WbsType[];
    costCenters: CostCenter[];
    systemCostTypes: CostType[];
    formulas: {id: string, name: string}[];
    units: UnitDto[];
}

// this object is used by the updated$ observables to communicate changes
export class ItemUpdate<T> {
  item: T;
  fieldName: string;
  // feel free to add any new properties that needs to be communicated as updated
}

export class ItemRow {
    public item: Item;
    private _costItems: CostItem[];
    private _wbsItems: WbsItem[];
    private _grandCostItems: GrandCostItem[];
    
    public jobCostCategoryWbsItems: WbsItem[];
    //public wbsTypes: WbsType[];
    //public costTypes: CostType[];
    //public formulas: {id: string, name: string}[];
    //public costCenters: CostCenter[];
    private _showTheseCostCenters: CostCenter[] = [];
    private _showTheseWbsTypes: WbsType[] = [];
    public errorIds: string[] = []; // when a control goes into an error state (e.g. the field is too long) then we add the id of the of the control here
    public get hasErrors(): boolean { return this.errorIds && this.errorIds.length > 0; }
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

    
    constructor(item: Item, collections: ItemRowCollections, jobCostCategoryWbsItems: WbsItem[]) {
        this.item = item;
        //this.costItems = [];
        //this.grandCostItems = [];
        this.collections = collections;

        // TODO: rather then pass these separately as @Inputs, easier to just pu them here
        this.jobCostCategoryWbsItems = jobCostCategoryWbsItems;
        //this.formulas = formulas;
        //this.costCenters = costCenters;

 
        if ( ! item.costs) {
            item.costs = {};
        }

        if (this.collections && this.collections.costCenters && this.collections.costCenters.length > 0) {
            this._showTheseCostCenters = this._showTheseCostCenters.concat(this.collections.costCenters);
        }
    }

    get id() : string {
        let id = "";
        if (this.item && this.item.id)
            id = this.item.id;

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
        if ( ! this._costItems) {
            this.loadItemRowCostItems();
        }
    
        return this._costItems;
    }

    // lazy load these
    public get grandCostItems(): GrandCostItem[] {
        if ( ! this._grandCostItems) {
            this.loadItemRowGrandCostItems();
        }
 
        return this._grandCostItems;
    }

    // let the item row know it needs to recalc the grand unit cost
    public costItemUpdated(costItem: CostItem, values: Object) {
        Object.keys(values).forEach(key => {
            this.costItemUpdatedSubject.next({item: costItem, fieldName: key}); 
        });

        const grandUpdates = [];
        this.grandCostItems.forEach(gci => {
            if (costItem.costCenter === gci.costCenter) {
                const costItems = this.costItems.filter(ci => ci.costCenter === gci.costCenter);
                const originalUnitCost = gci.unitCost;
                const originalTotal = gci.total;
                gci.unitCost = 0;
                costItems.forEach(ci => {
                    if (ci.unitCost)
                        gci.unitCost += ci.unitCost;
                    
                    // TODO: add total to CostItem viewModel so it can work with estimate costs and library costs
                    //if (ci.total)
                    //    gci.total += ci.total;
                });

                if (originalUnitCost !== gci.unitCost)
                    this.grandCostItemUpdatedSubject.next({item: gci, fieldName: this.nameof<GrandCostItem>("unitCost")});
                    
                if (originalTotal !== gci.total)
                    this.grandCostItemUpdatedSubject.next({item: gci, fieldName: this.nameof<GrandCostItem>("total")});
            }
        });
    }

    public itemUpdated(fieldName?: string) {

        // TODO: refactor to support non-field changes more explicitly.
        // There is no fieldname in the case of selecting or deselecting item cost types
        // but we still need to update the grand totals in this case.
        if (!fieldName) {
            this.costItems.forEach(costItem => {
                this.costItemUpdated(costItem, {});
            });
        }

        this.itemUpdatedSubject.next({item: this.item, fieldName: fieldName ? fieldName : ""});
    }

    // lazy load these
    public get wbsItems(): WbsItem[] {
        if ( ! this._wbsItems) {
            this.loadItemRowWbsItems();
        }
 
        return this._wbsItems;
    }

    public createGrandCostItem(costCenter?: CostCenter): GrandCostItem {
        const gci = new GrandCostItem();
        gci.unitCost = 0;
        gci.total = 0;
        gci.costCenter = costCenter;
        gci.displayNameUnitCost = "Unit Cost"; // TODO: localize
        //gci.displayNameTotal = "Total"; // TODO: localize
        
        let costs = this.item.costs;
        
        if (costs) {
            Object.keys(costs).forEach(key => {
                const unitCost = costs[key].unitCost;
                if (unitCost) {
                    if (!costCenter || costCenter == costs[key].costCenter) {
                        gci.unitCost += unitCost;
                    }
                }

                // TODO: fix when cost have totals
                //const total = costs[key].total;
                const total = 0;
                if (total)
                    gci.total += total;
            });
        }

        return gci;
    }

    addCostCenterToShow(costCenter: CostCenter) {
        this._showTheseCostCenters.push(costCenter);
    }
    
    // pass in an array of costCenters to limit what the item row displays
    public showTheseCostCenters(costCenters: CostCenter[] | undefined) {
        this._showTheseCostCenters = costCenters;

        this.loadItemRowCostItems();
        this.loadItemRowGrandCostItems();
    }

    // pass in an array of wbsTypes (or undefined) to limit what the item row displays
    public showTheseWbsTypes(wbsTypes: WbsType[] | undefined) {
        this._showTheseWbsTypes = wbsTypes;

        this.loadItemRowWbsItems();
    }
    
    loadItemRowCostItems(costItemsLoadFrom?: CostItem[]) {
        if (costItemsLoadFrom == undefined) {
            costItemsLoadFrom = [];
            if (this.item && this.item.costs && Object.keys(this.item.costs).length) {
                 Object.keys(this.item.costs).forEach(costTypeCode => {
                    const costItem = this.item.costs[costTypeCode]; 
                    if (costItem) {
                        costItemsLoadFrom.push(costItem);
                    }
                });
             }
        }

        if (this._costItems == undefined) {
            this._costItems = [];
        } else {
            this._costItems.clear();
        }

        costItemsLoadFrom.forEach(ci => {
            let show = true;
            if (ci.costCenter && this._showTheseCostCenters) {
                show = this._showTheseCostCenters.firstOrDefault(cc => cc.id === ci.costCenter.id) != undefined;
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
            const ci1CostCenter = ci1.costCenter;
            const ci2CostCenter = ci2.costCenter;

            if (ci1CostCenter && ci1CostCenter.order)
                ci1Order = ci1CostCenter.order;

            if (ci2CostCenter && ci2CostCenter.order) {
                ci2Order = ci2CostCenter.order;
            }

            if (ci1Order === ci2Order) {
                const ci1CostType = ci1.costType;
                const ci2CostType = ci2.costType;
                ci1Order = 0;
                ci2Order = 0;

                if (ci1CostType && ci1CostType.order)
                    ci1Order = ci1CostType.order;

                if (ci2CostType && ci2CostType.order) {
                    ci2Order = ci2CostType.order;
                }
            }

            return ci1Order - ci2Order;
        });
    }

    loadItemRowGrandCostItems(grandCostItemsLoadFrom?: GrandCostItem[]) {
        const costCenters = this.collections.costCenters;
        if (grandCostItemsLoadFrom == undefined) {
            grandCostItemsLoadFrom = [];
            if (costCenters && costCenters.length) {
                costCenters.forEach(cc => {
                    grandCostItemsLoadFrom.push(this.createGrandCostItem(cc));
                });
            } else {
                grandCostItemsLoadFrom.push(this.createGrandCostItem());
            }
        }

        if (this._grandCostItems == undefined)
            this._grandCostItems = [];
        else
            this._grandCostItems.clear();
        
        grandCostItemsLoadFrom.forEach(gci => {
            let show = true;
            if (gci.costCenter && this._showTheseCostCenters)
                show = this._showTheseCostCenters.firstOrDefault(cc => cc.id === gci.costCenter.id) != undefined;

            if (show)
                this._grandCostItems.push(gci);
        });

        // we want to sort the grandCostItems by costCenter order
        this._grandCostItems.sort((gci1, gci2) => {
            let gci1Order = 0;
            let gci2Order = 0;

            if (gci1.costCenter && gci1.costCenter.order)
                gci1Order = gci1.costCenter.order;

            if (gci2.costCenter && gci2.costCenter.order) {
                gci2Order = gci2.costCenter.order;
            }

            return gci1Order - gci2Order;
        });

    }

    loadItemRowWbsItems(wbsItemsLoadFrom?: WbsItem[]) {
        if (wbsItemsLoadFrom == undefined) {
            wbsItemsLoadFrom = [];
            if (this.item && this.item.wbses) {
                Object.keys(this.item.wbses).forEach(key => 
                    wbsItemsLoadFrom.push(this.item.wbses[key])
                );
            }
        }
        
        if ( ! this._wbsItems)
            this._wbsItems = [];
        else
            this._wbsItems.clear();

        wbsItemsLoadFrom.forEach(wi => {
            let show = true;
            if (this._showTheseWbsTypes)
                show = this._showTheseWbsTypes.firstOrDefault(wt => wt.id === wi.wbsType.id) != undefined;

            if (show)
                this.wbsItems.push(wi);
        });

        this.wbsItems.sort((wi1, wi2) => {
            let wi1Order = 0;
            let wi2Order = 0;
            const wi1WbsType = wi1.wbsType;
            const wi2WbsType = wi2.wbsType;

            if (wi1WbsType && wi1WbsType.order)
                wi1Order = wi1WbsType.order;

            if (wi2WbsType && wi2WbsType.order) {
                wi2Order = wi2WbsType.order;
            }

            return wi1Order - wi2Order;
        });
    }
}

