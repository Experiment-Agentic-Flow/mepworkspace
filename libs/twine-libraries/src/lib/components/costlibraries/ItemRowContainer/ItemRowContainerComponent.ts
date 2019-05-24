import { Component, Input, ViewChild, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemColumn, Selected } from "../ItemsContainer/ItemsContainerComponent";
import { DropdownItem } from '../../../common/BaseDropdown';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem} from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
//import { ItemColumn } from "../ItemsContainer/ItemsContainerComponent";
import { ItemRow, GrandCostItem } from "../ItemRowContainer/item-row";
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { RowHelper, RowHelperColors } from '../../../utils/row-helper/row-helper';

@Component({
    selector: "item-row-container",
    templateUrl: "./ItemRowContainerComponent.html",
    styleUrls: [
        "./ItemRowContainerComponent.css"
    ]
})
export class ItemRowContainerComponent implements OnInit, OnChanges{
    // Mainly for test
    @ViewChild(TabsComponent) tabsComp: TabsComponent;
    //@Input() isExpanded = false;
    @Input() library: LibraryDataVM;
    @Input() selected: Selected;
    @Input() itemRow: ItemRow;
    //@Input() item: Item;
    @Input() itemColumnInfos: {fieldName: string, width: string}[];  //optional
    @Input() testItemUniqueItemCode: {exists: (value: string) => boolean}; 
    @Output() fieldChanged = new EventEmitter<{itemRow: ItemRow, item: Item | CostItem | GrandCostItem, values: object}>();
    @Output() itemAdded = new EventEmitter<{itemRow: ItemRow, item: Item | CostItem}>();
    @Output() itemDeleted = new EventEmitter<{itemRow: ItemRow, item: Item | CostItem}>();

    
    menuItems: DropdownItem[] = [];
    private _itemRow: ItemRow;
    public unitSearchProvider; // TODO
    public item: Item;
    //public systemCostTypes: CostType[] = [];
    private nameof = <T>(name: keyof T) => name;

    constructor(private rowHelper: RowHelper){
    }

    ngOnChanges(changes: SimpleChanges) {
        //console.log("ItemRowContainerComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        //if (Object.keys(changes).any(key => key == this.nameof<ItemRowContainerComponent>("itemRow")))
            this.initFromInputs();
    }
 
    initFromInputs() {
        this.item = undefined;
        if (this.itemRow)
            this.item = this.itemRow.item;

        //this.systemCostTypes = this.library.systemCostTypes;
        }

    wbsColumns: WbsColumn[] = [
        /*{field: "wbsType.name", name: "WBS", width: "200px"},*/
        {field: "code", name: "Code", width: "100px"},
        {field: "name", name: "Name", width: "300px"},
        /*{field: "unit", name: "Unit", width: "100px"},*/
    ];

    get id() {
        return this.item ? `irc${this.item.id}` : "none";
    }

    get wbsKeys() {
        return this.item && this.item.wbses ? Object.keys(this.item.wbses) : [];
    }

    get wbsTypes() {
        //console.log(this.library ? "got library" : "no library");
        //console.log(this.library && this.library.wbsTypes ? "got types" : "no types");
        return this.library.wbsTypes;
    }

    // TODO: Need ItemRow as view model of ItemDto or move isSelected (and others) to ItemDto
    //isSelected = false;

    ngOnInit(){
        // TODO: Hide/disable item w/ pending action
        let menuItem = new DropdownItem(LocalizationManager.getElementText('Duplicate'));
        menuItem.key = MoreKeys.Duplicate;
        this.menuItems.push(menuItem);
        
        menuItem = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
        menuItem.key = MoreKeys.Delete;
        this.menuItems.push(menuItem);
    }

    onExpandCollapseClick() {
        //this.isExpanded = !this.isExpanded;
        //this.isSelected = true;
        //this.selected.item = this.isExpanded ? this.item : null;

        if (! this.selected.itemRow) {
            let div = document.getElementById("items-list");
            let scrollTop = div.scrollTop;
            //this.selected.scrollY = scrollTop;
            this.selected.itemRow = this.itemRow;
            this.selected.itemRow.isExpanded = true;
        }
        else {
            this.selected.itemRow.isExpanded = false;
            this.selected.itemRow = null;
        }
    }

    saveChange(field) {
        var cell = document.getElementById(this.item.id + "." + field);
        if (cell) {
            var before = this.item[field];
            var after = cell.innerHTML;
            if (before != after) {
                //todo: save the change
                if (!cell.innerText)
                    after = " ";
                console.log(after);
                after = after.replace(/&lt;/g, "<");
                after = after.replace(/&gt;/g, ">");
                console.log(after);
                this.item[field] = after;
            }
        }
    }

    moreClicked(key: string) {
        console.log(`moreClicked: ${key}, ${this.id}`);

        // something like this
        if (key == "delete")
            this.itemDeleted.emit({itemRow: this.itemRow, item: this.item});
    }

    focusChanged(itemRow: ItemRow, focused: boolean) {
        this.rowHelper.rowHilited(focused ? itemRow : undefined);
    }

    // TODO: decide if the ItemsContainer is responsible for talking to the persist layer or if the ItemRowContainer is
    // For now, we are passing it up

    costItemFieldChanged(itemRow: ItemRow, costItem: CostItem, values: object) {
        this.fieldChanged.emit({itemRow: itemRow, item: costItem, values: values});
    }

    grandCostItemFieldChanged(itemRow: ItemRow, grandCostItem: GrandCostItem, values: object) {
        this.fieldChanged.emit({itemRow: itemRow, item: grandCostItem, values: values});
    }

    costItemAdded(itemRow: ItemRow, costType: CostType) {
        const costItem = new CostItem();
        costItem.costType = costType;
        itemRow.item.costs[costType.code] = costItem;
        
        this.applyCostItemsChange(itemRow);

        this.itemAdded.emit({itemRow: itemRow, item: costItem})           
    }
    
    costItemRemoved(itemRow: ItemRow, costType: CostType) {
        const costItemToRemove = itemRow.item.costs[costType.code];
        delete(itemRow.item.costs[costType.code]);

         // TODO save the change to persist
         alert(`pretend we saved-to-persist the removal of the CostType '${costType.name}' of the item '${itemRow.item.description}'`); 
         this.applyCostItemsChange(itemRow);

         this.itemDeleted.emit({itemRow: itemRow, item: costItemToRemove});         
    }

    private applyCostItemsChange(itemRow: ItemRow) {
        const costCenters = itemRow.collections.costCenters;
        //const costItems = [];
        //Object.keys(itemRow.item.costs).forEach(key => {
        //    costItems.push(itemRow.item.costs[key]);
        //});

        // TODO: this is a temp  solution
        if (costCenters && costCenters.length) {
            itemRow.collections.costCenters.forEach( cc => {
                itemRow.cloneCostsToCostCenter(itemRow.item.costs, cc);
            });
        }
        
        this.itemRow.loadItemRowCostItems();//costItems);
    }


    itemFieldChanged(itemRow: ItemRow, values: object) {
        this.fieldChanged.emit({itemRow: itemRow, item: itemRow.item, values: values});
    }

    wbsItemAssigned(itemRow: ItemRow, wbsItem: WbsItem) {
        itemRow.item.wbses[wbsItem.wbsType.code] = wbsItem;
        // just one idea of how to pass this info back
        const wbsesFieldName = this.nameof<Item>("wbses");
        const values = {};
        const assign = {};
        assign[wbsItem.wbsType.code] = wbsItem;
        values[wbsesFieldName] = assign;
        this.fieldChanged.emit({itemRow: itemRow, item: itemRow.item, values: values});
    }

    onMouseEnter() {
        this.rowHelper.hoveringRow = this.item;
    }

    onMouseLeave() {
        this.rowHelper.hoveringRow = undefined;
    }

    get bgColor(){
        if (this.item.id == undefined)
            return RowHelperColors.newState;

        if (this.rowHelper.isHiliting(this.item))
            return RowHelperColors.hilite;
        if (this.rowHelper.isHovering(this.item))
            return RowHelperColors.hover;

        return RowHelperColors.default;
    }
}

export class WbsColumn {
    field: string;
    name: string;
    width: string;
}