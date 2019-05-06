import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";

export class ItemRow {
    public item: Item;
    public costItems: CostItem[];
    public costCenters: CostCenter[];
    public wbsItems: WbsItem[];
    
    // this is just an idea, rather than passing a lot of @Inputs into the form component
    public libraryCollections: {
        jobCostCategoryWbsItems: WbsItem[];
        formulas: {id: string, name: string}[];
    }

    private _showTheseCostCenters: CostCenter[];
    private _showTheseWbsTypes: WbsType[] = [];
   
    public showDetails: boolean;
    public isSelected = false;

    constructor(item: Item) {
        this.item = item;
        this.costItems = [];
        this.costCenters = [];
        this.wbsItems = [];
        // TODO: consider
        this.libraryCollections = {jobCostCategoryWbsItems: [], formulas: []};

        this.loadItemRowCostItems();
        this.loadItemRowWbsItems();
        }

    // pass in an array of costCenters to limit what the item row displays
    public showTheseCostCenters(costCenters: CostCenter[]) {
        this._showTheseCostCenters = costCenters;

        this.loadItemRowCostItems();
    }

    // pass in an array of wbsTypes (or undefined) to limit what the item row displays
    public showTheseWbsTypes(wbsTypes: WbsType[]) {
        this._showTheseWbsTypes = wbsTypes;

        this.loadItemRowWbsItems();
    }
    
    loadItemRowCostItems(costItems?: CostItem[]) {
        if (costItems == undefined) {
            costItems = [];
            Object.keys(this.item.costs).forEach(key => 
                costItems.push(this.item.costs[key])
            );
        }

        this.costItems.clear();
        costItems.forEach(ci => {
            let show = true;
            if (ci.costCenter && this._showTheseCostCenters)
                show = this._showTheseCostCenters.firstOrDefault(cc => cc.id === ci.costCenter.id) != undefined;

            if (show)
                this.costItems.push(ci);
        });

        // we want to sort the costItems by costCenter order (if there are costCenters) then costType order
        // we are not assuming that the order fields are filled in, someday we can be sure they will be
        this.costItems.sort((ci1, ci2) => {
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

    loadItemRowWbsItems(wbsItems?: WbsItem[]) {
        if (wbsItems == undefined) {
            wbsItems = [];
            Object.keys(this.item.wbses).forEach(key => 
                wbsItems.push(this.item.wbses[key])
            );
        }

        this.wbsItems.clear();
        wbsItems.forEach(wi => {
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
