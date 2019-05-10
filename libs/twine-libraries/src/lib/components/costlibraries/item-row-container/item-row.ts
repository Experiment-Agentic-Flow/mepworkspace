import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";

export class ItemRow {
    public item: Item;
    public costItems: CostItem[];
    public costTypes: CostType[];
    public wbsItems: WbsItem[];
    public wbsTypes: WbsType[];
    
    public jobCostCategoryWbsItems: WbsItem[];
    public formulas: {id: string, name: string}[];
    public costCenters: CostCenter[];

    private _showTheseCostCenters: CostCenter[];
    private _showTheseWbsTypes: WbsType[] = [];
   
    public showDetails: boolean;
    public isSelected = false;

    constructor(item: Item, costTypes: CostType[], wbsTypes: WbsType[], costCenters: CostCenter[], jobCostCategoryWbsItems: WbsItem[], formulas: {id: string, name: string}[]) {
        this.item = item;
        this.costItems = [];
        this.wbsItems = [];
        this.costTypes = costTypes;
        this.wbsTypes = wbsTypes;

        // TODO: rather then pass these separately as @Inputs, easier to just pu them here
        this.jobCostCategoryWbsItems = jobCostCategoryWbsItems;
        this.formulas = formulas;
        this.costCenters = costCenters;

        // TODO: when the cost centers chip feature is working, this will need changes
        if (this.costCenters && this.costCenters.length) {
            this.costCenters.forEach( cc => {
                this.cloneCostsToCostCenter(item.costs, cc);
            });
        }

        this.loadItemRowCostItems();
        this.loadItemRowWbsItems();
    }

    // pass in an array of costCenters to limit what the item row displays
    public showTheseCostCenters(costCenters: CostCenter[] | undefined) {
        this._showTheseCostCenters = costCenters;

        this.loadItemRowCostItems();
    }

    // pass in an array of wbsTypes (or undefined) to limit what the item row displays
    public showTheseWbsTypes(wbsTypes: WbsType[] | undefined) {
        this._showTheseWbsTypes = wbsTypes;

        this.loadItemRowWbsItems();
    }
    
    loadItemRowCostItems(costItems?: CostItem[]) {
        if (costItems == undefined) {
            costItems = [];
            if (this.item.costCenterCosts && Object.keys(this.item.costCenterCosts).length) {

                Object.keys(this.item.costCenterCosts).forEach(costCenterName => {
                    const costs = this.item.costCenterCosts[costCenterName];
                    Object.keys(costs).forEach(costTypeCode => {
                        costItems.push(costs[costTypeCode]);
                    });
                });
            } else {

                Object.keys(this.item.costs).forEach(costTypeCode => 
                    costItems.push(this.item.costs[costTypeCode])
                );
            }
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

    // TODO: remove or move eventually, this supports temporary code now, although
    // something like it will be needed down the road elesewhere
    cloneCostsToCostCenter(costs:  { [costTypeCode: string] : CostItem; }, costCenter: CostCenter) {
        const cloned = {};

        Object.keys(costs).forEach(costTypeCode => {

            const costItem = costs[costTypeCode];
            const copy = new CostItem();
            Object.assign(copy, costItem); 
            copy.costCenter = costCenter;
            cloned[costTypeCode] = copy;
        });

        if ( ! this.item.costCenterCosts)
            this.item.costCenterCosts = {};
        
        this.item.costCenterCosts[costCenter.name] = cloned;
    }
}
