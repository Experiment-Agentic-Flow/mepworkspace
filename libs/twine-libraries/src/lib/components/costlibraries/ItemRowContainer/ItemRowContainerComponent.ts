import { Component, Input, ViewChild, OnInit, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { Expanded } from "../ItemsContainer/ItemsContainerComponent";
import { DropdownItem } from '../../../common/BaseDropdown';
import { LibraryData as LibraryDataVM } from "libs/twine-libraries/src/lib/models/viewmodel/librarydata";
import { Item, Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { Cost as CostItem } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { Wbs as WbsItem } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
//import { ItemColumn } from "../ItemsContainer/ItemsContainerComponent";
import { ItemRow, GrandCostItem } from "../ItemRowContainer/item-row";
import { MoreKeys } from '../../../common/MoreMenuComponent';
//import { ItemRowService } from '../../../utils/row-helper/row-helper';
import { RowHelper, RowHelperColors } from '../../../utils/row-helper/row-helper';
import { Subject, Observable, Subscription } from "rxjs";
import { Key } from "@grapecity/wijmo";
import { WbsType as WbsTypeVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { ItemUpdate } from "../ItemRowContainer/item-row";
import { nameof } from "../../../utils/nameof";
import { ItemFieldNames } from 'libs/twine-persist/src/lib/costlibraries/models/dto/item';
import { TranslocoService } from '@ngneat/transloco';

@Component({
    selector: "item-row-container",
    templateUrl: "./ItemRowContainerComponent.html",
    styleUrls: [
        "./ItemRowContainerComponent.css"
    ]
})
export class ItemRowContainerComponent implements OnChanges, OnDestroy {
    //private itemUpdateSub: any;

    // Mainly for test
    @ViewChild(TabsComponent, { static: false }) tabsComp: TabsComponent;
    //@Input() isExpanded = false;
    @Input() library: LibraryDataVM;
    @Input() selectedChipWbsTypes: WbsTypeVM[];
    @Input() expanded: Expanded;
    @Input() itemRow: ItemRow;
    @Input() hidden: boolean;
    //@Input() item: Item;
    @Input() itemColumnInfos: { fieldName: string, width: string }[];  //optional
    @Input() testItemUniqueItemCode: { exists: (value: string) => boolean };
    @Input() updated$: Observable<ItemUpdate<Item>>;
    @Output() fieldChanged = new EventEmitter<{ itemRow: ItemRow, item: Item | CostItem | GrandCostItem, values: object }>();
    @Output() itemAdded = new EventEmitter<{ itemRow: ItemRow, item: Item | CostItem }>();
    @Output() itemDeleted = new EventEmitter<{ itemRow: ItemRow, item: Item | CostItem }>();
    @Output() itemDuplicated = new EventEmitter<{ itemRow: ItemRow, item: Item | CostItem }>();
    @Output() itemExpandedOrCollapsed = new EventEmitter<{ itemRow: ItemRow, isExpanded: boolean }>();

    collapseChildWbsLists: Subject<any> = new Subject();

    public menuItems: DropdownItem[] = [];
    private _updatedSubscription: Subscription;

    private _flatWbses: WbsTypeVM[] = [];
    private _hierWbses: WbsTypeVM[] = [];

    get selectedHierWbsTypes(): WbsTypeVM[] {
        this._hierWbses = [];

        if (!this.selectedChipWbsTypes)
            return this._hierWbses;

        this.selectedChipWbsTypes.forEach(wt => {
            //if wt has no, or only one child wbs type, this is a flat type
            let child = this.library.systemWbsTypes.find(cwt => cwt.parentId == wt.id);

            if (child)
                child = this.library.systemWbsTypes.find(cwt => cwt.parentId == child.id);

            if (child)
                this._hierWbses.push(wt);
        });

        return this._hierWbses;
    }

    get selectedFlatWbsTypes(): WbsTypeVM[] {
        this._flatWbses = [];

        if (!this.selectedChipWbsTypes)
            return this._flatWbses;

        this.selectedChipWbsTypes.forEach(wt => {
            //if wt has no, or only one child wbs type, this is a flat type
            let child = this.library.systemWbsTypes.find(cwt => cwt.parentId == wt.id);

            if (child)
                child = this.library.systemWbsTypes.find(cwt => cwt.parentId == child.id);

            if (!child)
                this._flatWbses.push(wt);
        });

        return this._flatWbses;
    }

    constructor(private rowHelper: RowHelper,
        private readonly translation: TranslocoService) {//}, private itemRowService: ItemRowService){}
    }

    collapseWbsLists(dummy: any) {
        this.collapseChildWbsLists.next(1);
    }

    ngOnChanges(changes: SimpleChanges) {
        //console.log("ItemRowContainerComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        //if (Object.keys(changes).any(key => key == this.nameof<ItemRowContainerComponent>("itemRow")))
        this.initFromInputs();

        if (changes[nameof<ItemRowContainerComponent>("updated$")])
            this.initFromUpdated();

        if (changes["itemRow"] && changes["itemRow"].currentValue) {
            this.menuItems.clear();

            let menuItem = new DropdownItem(this.translation.translate('duplicate'));
            menuItem.key = MoreKeys.Duplicate;
            menuItem.visible = !this.itemRow.item.isNewRow;
            this.menuItems.push(menuItem);

            menuItem = new DropdownItem(this.translation.translate('delete'));
            menuItem.key = MoreKeys.Delete;
            menuItem.disabled = this.itemRow.item.pendingDelete;
            this.menuItems.push(menuItem);

            if (this.isExpanded) {
                setTimeout(() => this.setTabsHeights(), 350);
            }
        }
    }

    ngOnDestroy() {
        this.unsubscribeUpdated();
    }

    // convenient property via getter
    public get item(): Item {
        return this.itemRow ? this.itemRow.item : undefined;
    }

    public myTl(key: string): string {
        return this.translation.translate('itemRowContainer.' + key);
    }

    initFromInputs() {
    }

    unsubscribeUpdated() {
        // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in
        if (this._updatedSubscription) {
            this._updatedSubscription.unsubscribe();
            this._updatedSubscription = undefined;
        }
    }

    initFromUpdated() {
        this.unsubscribeUpdated();

        if (!this.updated$)
            return;

        this._updatedSubscription = this.updated$.subscribe(update => {
            if (update.item === this.item) {
                if (update.fieldName === nameof<Item>("id")) {
                    this.itemWasCreated();
                }
            }
        },
            error => {
                console.log(error);
            });
    }

    get id() {
        return this.item ? `irc${this.item.id}${(this.itemRow && this.isExpanded) ? 'exp' : ''}` : "none";
    }

    // Uncomment it if needed.
    // get wbsKeys() {
    //     return this.item && this.item.wbses ? Object.keys(this.item.wbses) : [];
    // }

    get wbsTypes() {
        //console.log(this.library ? "got library" : "no library");
        //console.log(this.library && this.library.wbsTypes ? "got types" : "no types");
        return this.library.wbsTypes;
    }

    get isExpanded(): boolean {
        return this.expanded && this.expanded.itemRow === this.itemRow;
    }

    onExpandKeyUp(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.onExpandCollapseClick();
        }
    }

    onExpandCollapseClick() {
        if (this.itemRow.item.isNewRow || this.itemRow.errorIds.length) {
            return;
        }

        //this.isExpanded = !this.isExpanded;
        //this.selected.item = this.isExpanded ? this.item : null;
        const expanding = !this.expanded.itemRow;
        if (expanding) {
            //let div = document.getElementById("items-list");
            //let scrollTop = div.scrollTop;
            //this.selected.scrollY = scrollTop;

            //this copy of the itemRow is so we don't expand the itemRow of the item in the list.
            //we only want to expand the item in the form
            //const itemRow = new ItemRow(this.item, this.itemRow.collections, this.itemRow.jobCostCategoryWbsItems);
            //itemRow.isExpanded = true;

            this.expanded.itemRow = this.itemRow;
            //this.expanded.itemRow.isExpanded = true;
            this.rowHelper.hilitingRow = this.item;
            //this.itemRowService.expandedItemRow = this.itemRow;
            if (this.itemExpandedOrCollapsed) {
                this.itemExpandedOrCollapsed.emit({ itemRow: this.itemRow, isExpanded: true });
            }

            setTimeout(() => {
                // Set tabs' heights
                this.setTabsHeights();
                // Focus on icon of expanded row
                let element = document.getElementById(`${this.id}:expand-collapse`);

                if (element) {
                    element.focus();
                }
            }, 250);
        }
        else {
            this.rowHelper.hilitingRow = undefined;
            //this.itemRowService.collapsedRow = this.expanded.itemRow;
            //this.expanded.itemRow.isExpanded = false;
            this.expanded.itemRow = null;
            if (this.itemExpandedOrCollapsed) {
                this.itemExpandedOrCollapsed.emit({ itemRow: this.itemRow, isExpanded: false });
            }
        }
    }

    onResize() {
        // TODO: Throttle resize events
        if (this.isExpanded)
            setTimeout(() => this.setTabsHeights(), 250);
    }

    get allCostsCentersAreUnselected(): boolean {
        // Do we have any cost centers?
        if (this.itemRow.collections.costCenters && this.itemRow.collections.costCenters.length > 0) {
            // yes, are no cost item rows being displayed?
            if (this.itemRow.costItems.length == 0) {
                // none are displayed, check if there are any costs for this item
                if (this.itemRow.item.costs && Object.keys(this.itemRow.item.costs).length > 0) {
                    return true;  // filters must all be unselected
                }
            }
        }

        return false;
    }

    private setTabsHeights() {
        let id1 = `${this.id}-tab1content`;
        let id2 = `${this.id}-tab2content`;

        if (! this.tabsComp)
            return;

        const client = window.innerHeight;
        let height = 0;

        //costs tab
        let costdiv = document.getElementById(id1);

        //account for if there is no tab1content
        if (!costdiv) {
            id1 = `${this.id}-nocost`;
            costdiv = document.getElementById(id1);
        }

        //wbs tab
        let wbsdiv = document.getElementById(id2);

        //account for if there is no tab2content
        if (!wbsdiv) {
            id1 = `${this.id}-nobws`;
            wbsdiv = document.getElementById(id1);
        }
        if (!wbsdiv) {
            id1 = `${this.id}-nobwstypes`;
            wbsdiv = document.getElementById(id1);
        }

        //the active tab div
        let div: HTMLElement = null;

        //only measure the active tab div
        if (this.tabsComp.tabs[0].active) {
            div = costdiv;
        }
        else {
            div = wbsdiv;
        }

        //measure the active tab
        if (div !== undefined && div !== null) {
            const top = div.getBoundingClientRect().top;

            //the bottom should be 32 pixels up from the bottom of the interior of the browser window
            height = Math.max(0, client - top - 32);
        }

        //set both tab heights to the measured height
        if (costdiv && div)
            costdiv.style.height = height + "px";

        if (wbsdiv && div)
            wbsdiv.style.height = height + "px";
    }

    setCollapseExpandState(isExpanded: boolean) {
        if (isExpanded) {
            this.expanded.itemRow = this.itemRow;
            //this.expanded.itemRow.isExpanded = true;
        } else {
            //this.expanded.itemRow.isExpanded = false;
            this.expanded.itemRow = null;
        }
    }

    // Uncomment it if needed
    //this is a fix (hack) for angular virtual scroll not refreshing the items list after adding a new item to it
    // refreshLibrary(old: LibraryDataVM): LibraryDataVM {
    //     let lib = new LibraryDataVM();

    //     //duplicate the library
    //     for (const key in old) {
    //         if (old.hasOwnProperty(key)) {
    //             lib[key] = old[key];
    //         }
    //     }

    //     //duplicate the items list
    //     lib.items = [];
    //     for (const key in old.items) {
    //         if (old.items.hasOwnProperty(key)) {
    //             //duplicate the item
    //             let olditem = old.items[key];
    //             let item = new ItemVM();
    //             for (const key2 in olditem) {
    //                 if (olditem.hasOwnProperty(key2)) {
    //                     item[key2] = olditem[key2];
    //                 }
    //             }
    //             lib.items[key] = item;
    //         }
    //     }

    //     return lib;
    // }

    /*
    saveChange(item: Item, field: string) {
        let cell = document.getElementById(this.item.id + "." + field);
        if (cell) {
            let before = this.item[field];
            let after = cell.innerHTML;
            if (before != after) {
                if (!cell.innerText)
                    after = " ";
                after = after.replace(/&lt;/g, "<");
                after = after.replace(/&gt;/g, ">");

                let values = {id: this.item.id};
                values[field] = after;

                //this.changedItemField.emit(values);

                //save to db
                // TODO: Construct JsonPatch from changes
                this.itemUpdateSub = this.itemService.update(values).subscribe(data => {
                    let item = data;

                    console.log("changed " + field + " from \"" + before + "\" to \"" + after + "\"");

                    //test if angular refreshes
                    //this.item[field] = "something completely different";

                    //this.library = this.refreshLibrary(this.library);
                    //this.item = this.library.items.find(i => i.id == this.item.id);

                    //test revert the value
                    //this.item[field] = before;
                },
                error => {
                    //revert the value
                    this.item[field] = before;
                    //TODO: let user know
                    console.log("error updating item " + error);
                });
            }
        }
    }
*/
    // rewrite of saveChanges above to receive changes object
    /*
        saveChange2(item: Item, changes: object) {
            const fieldNamesOfChanges = Object.keys(changes);
            if (fieldNamesOfChanges.length > 0) {
                const values = {id: this.item.id};
                Object.assign(values, changes);
                //save to db
                // Controller's PartialUpdate doesn't return data
                // TODO: Construct JsonPatch from changes before calling new update()
                this.itemUpdateSub = this.itemService.update(values).subscribe(data => {
                    const itemReturned = data;
                    fieldNamesOfChanges.forEach(fieldName => {
                        const before = item[fieldName];
                        const after = changes[fieldName];

                        console.log("changed " + fieldName + " from \"" + before + "\" to \"" + after + "\"");

                        // update the item with the successful change
                        item[fieldName] = after;
                    });
                },
                error => {
                    //revert the value
                    //this.item[field] = before;
                    //TODO: let user know
                    console.log("error updating item " + error);
                });
            }
        }
    */
    moreClicked(key: string) {
        if (key == MoreKeys.Duplicate) {
            // Don't disable menu since duplicate is similar to add and not destructive
            if (this.itemRow && !this.itemRow.hasErrors) {
                this.itemDuplicated.emit({ itemRow: this.itemRow, item: this.item });
            }
        } else if (key == MoreKeys.Delete) {
            this.item.pendingDelete = true;
            this.menuItems[0].disabled = this.menuItems[1].disabled = true;
            this.itemDeleted.emit({ itemRow: this.itemRow, item: this.item });
        }
    }

    focusChanged(itemRow: ItemRow, focused: boolean) {
        this.rowHelper.rowHilited(focused ? itemRow : undefined);
    }

    // TODO: decide if the ItemsContainer is responsible for talking to the persist layer or if the ItemRowContainer is
    // For now, we are passing it up

    costItemFieldChanged(itemRow: ItemRow, costItem: CostItem, values: object) {
        itemRow.costItemUpdated(costItem, values);


        this.fieldChanged.emit({ itemRow: itemRow, item: costItem, values: values });
    }

    grandCostItemFieldChanged(itemRow: ItemRow, grandCostItem: GrandCostItem, values: object) {
        this.fieldChanged.emit({ itemRow: itemRow, item: grandCostItem, values: values });
    }

    itemWasCreated() {
        this.menuItems[0].visible = true;
        this.item.isNewlyAdded = true;
    }

    // looks like we will be gwtting rid of this and use the service at the source of the change instaed
    //costItemAdded(itemRow: ItemRow, costType: CostType) {
    // const costItem = new CostItem();
    // costItem.costType = costType;
    // itemRow.item.costs[costType.code] = costItem;

    // this.applyCostItemsChange(itemRow);

    // this.itemAdded.emit({itemRow: itemRow, item: costItem});
    //}

    // looks like we will be gwtting rid of this and use the service at the source of the change instaed
    //costItemRemoved(itemRow: ItemRow, costType: CostType) {
    // const costItemToRemove = itemRow.item.costs[costType.code];
    // delete(itemRow.item.costs[costType.code]);

    //  // TODO save the change to persist
    //  alert(`pretend we saved-to-persist the removal of the CostType '${costType.name}' of the item '${itemRow.item.description}'`);
    //  this.applyCostItemsChange(itemRow);

    //  this.itemDeleted.emit({itemRow: itemRow, item: costItemToRemove});
    //}

    // Uncomment if needed
    // private applyCostItemsChange(itemRow: ItemRow) {
    //     // const costCenters = itemRow.collections.costCenters;
    //     // //const costItems = [];
    //     // //Object.keys(itemRow.item.costs).forEach(key => {
    //     // //    costItems.push(itemRow.item.costs[key]);
    //     // //});

    //     // // TODO: this is a temp  solution
    //     // if (costCenters && costCenters.length) {
    //     //     itemRow.collections.costCenters.forEach( cc => {
    //     //         itemRow.cloneCostsToCostCenter(itemRow.item.costs, cc);
    //     //     });
    //     // }

    //     this.itemRow.loadItemRowCostItems();//costItems);
    // }

    itemFieldChanged(itemRow: ItemRow, change: object) {
        //this.fieldChanged.emit({itemRow: itemRow, item: itemRow.item, fieldName: fieldName});
        //this.saveChange2(itemRow.item, values);

        const values = change["values"];
        const fieldName = values["fieldName"];

        if (fieldName === nameof<Item>("id")) {
            this.itemWasCreated();
            // Relay the message
            this.fieldChanged.emit({ itemRow: itemRow, item: itemRow.item, values: values });
            // TODO: Disable inputs if pending delete/duplicate?
        } else {
            // Reset height, esp. when adding first CT
            if (fieldName === ItemFieldNames.costTypes && this.isExpanded) {
                // A bit faster than others
                setTimeout(() => this.setTabsHeights(), 150);
            }
            // Relay the message
            this.fieldChanged.emit({ itemRow: itemRow, item: itemRow.item, values: values });
        }
    }

    // Uncomment if needed
    // wbsItemAssigned(itemRow: ItemRow, wbsItem: WbsItem) {
    //     itemRow.item.wbses[wbsItem.wbsType.code] = wbsItem;
    //     // just one idea of how to pass this info back
    //     const wbsesFieldName = nameof<Item>("wbses");
    //     const values = {};
    //     const assign = {};
    //     assign[wbsItem.wbsType.code] = wbsItem;
    //     values[wbsesFieldName] = assign;
    //     this.fieldChanged.emit({ itemRow: itemRow, item: itemRow.item, values: values });
    // }

    onMouseEnter() {
        if (!this.isExpanded)
            this.rowHelper.hoveringRow = this.item;
    }

    onMouseLeave() {
        if (!this.isExpanded)
            this.rowHelper.hoveringRow = undefined;
    }

    get bgColor() {
        if (this.isExpanded)
            return RowHelperColors.default;
        if (this.rowHelper.isHiliting(this.item))
            return RowHelperColors.hilite;
        if (this.rowHelper.isHovering(this.item))
            return RowHelperColors.hover;

        return RowHelperColors.default;
    }
}
