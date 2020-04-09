import { Component, Input, Output, EventEmitter, OnInit, AfterViewChecked } from "@angular/core"
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsTypeVM as WbsType, WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { ItemRow, GrandCostItem } from "../ItemRowContainer/item-row";
import { ItemFormItemRowComponent } from "../item-form-item-row/item-form-item-row.component"
import { LocalizationManager } from "../../../common/localization/LocalizationManager"
import { SnackbarService } from "../../../common/snackbar/SnackbarService"
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "../../../common/snackbar/SnackbarEntry"
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { RowHelper } from '../../../utils/row-helper/row-helper';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { FieldUtils } from "../../../utils/fieldutils/fieldutils";
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostDto } from "apps/twineui/src/app/dto/cost";
import { nameof } from "../../../utils/nameof";
import { TwineCommon } from "../../../utils/common/common";
import { ItemFieldNames } from "apps/twineui/src/app/dto/item";
import { TranslocoService } from '@ngneat/transloco';

@Component({
    selector: "items-container",
    templateUrl: "./ItemsContainerComponent.html",
    styleUrls: [
        "./ItemsContainerComponent.css"
    ]
})

export class ItemsContainerComponent implements OnInit, AfterViewChecked {

    private _library: LibraryDataVM
    @Input()
    set library(lib: LibraryDataVM) {
        this._library = lib;
        this.initializeForNewLibrary();
    }
    get library(): LibraryDataVM {
        return this._library;
    }
    @Input() selectedChipWbsTypes: WbsTypeVM[];
    @Output() fieldChanged = new EventEmitter<{ itemRow: ItemRow, item: Item | CostItem | GrandCostItem, values: object }>();
    @Output() itemDeleted = new EventEmitter<Item>();

    public currentCostCentersSelected: CostCenter[] = [];
    public itemRows: ItemRow[] = [];
    public testItemUniqueItemCode: TestCollectionField<Item>
    public jobCostCategoryWbsItems: WbsItem[] = [];
    //public formulas: {id: string, name: string}[] = [];
    // Total width = 1300px; paddings include 40 (left) and 36 (right)
    public itemColumnInfos: { fieldName: string, fieldDisplayName: string, width: string }[] = [
        //{fieldName: "id", fieldDisplayName: "id", width: 100},
        { fieldName: "code", fieldDisplayName: "Item Code", width: "12%" },//150
        { fieldName: "description", fieldDisplayName: "Description", width: "38%" },//500
        { fieldName: ItemFieldNames.takeOffUnit, fieldDisplayName: "Unit", width: "12%" },//150
        { fieldName: "formulaId", fieldDisplayName: "Formula", width: "19%" },//250
        { fieldName: ItemFieldNames.costTypes, fieldDisplayName: "Cost Category", width: "19%" },//250
    ];

    public focusHelper = new FocusHelper();

    public expanded: Expanded = new Expanded();

    constructor(private rowHelper: RowHelper, private itemService: CostLibraryItemService,
        private readonly snackbarService: SnackbarService,
        private readonly translation: TranslocoService) {
        this.rowHelper.reset();
    }

    private initializeForNewLibrary() {
        const jobCostCategoryWbsType = this.library.wbsTypes ? this.library.wbsTypes.firstOrDefault(wt => wt.isJobCostCategory) : undefined;

        if (jobCostCategoryWbsType)
            this.jobCostCategoryWbsItems = jobCostCategoryWbsType.wbses || [];

        // TODO: remove this mock data at some point
        if (!this.library.formulas || this.library.formulas.length === 0) {
            this.library.formulas = [];
            this.library.formulas.push({ id: "1", name: this.myTl('comingSoon') });
            //this.library.formulas.push({id: "1", name: "Slab Area"});
            //this.library.formulas.push({id: "2", name: "Slab Volume"});
        }

        this.buildItemRows(this.library.items);
        this.padContentWrapper();
    }

    public libraryLoaded(library: LibraryDataVM) {
        // costCenters isn't undefined in VM
        this.currentCostCentersSelected = [...library.costCenters];
    }

    public myTl(key: string): string {
        return this.translation.translate('itemsContainer.' + key);
    }

    ngOnInit() {
        //this.initializeForNewLibrary();
        const elems = document.getElementsByClassName('cdk-virtual-scroll-content-wrapper');
        this.contentWrapper = elems[0] as HTMLDivElement;

        const holders: { [key: string]: string } = {};
        holders[ItemFieldNames.code] = this.myTl('placeHolders.code');
        holders['description'] = this.myTl('placeHolders.description');
        holders['formulaId'] = this.myTl('placeHolders.formulaId');
        holders[ItemFieldNames.takeOffUnit] = this.myTl('placeHolders.takeOffUnit');
        holders[ItemFieldNames.costTypes] = this.myTl('placeHolders.costTypes');
        ItemFormItemRowComponent.dataEntryPlaceHolders = holders;
    }

    ngAfterViewChecked() {
        this.focusHelper.setFocusOnPendingId();
    }

    /*
    // use element.getBoundingClientRect() instead of this...
    getOffset( el ) {
        var _x = 0;
        var _y = 0;
        while( el && !isNaN( el.offsetLeft ) && !isNaN( el.offsetTop ) ) {
            _x += el.offsetLeft - el.scrollLeft;
            _y += el.offsetTop - el.scrollTop;
            el = el.offsetParent;
        }
        return { top: _y, left: _x };
    }
    */

    get itemsHeight(): string {
        let div = document.getElementById("items-list");
        if (div !== undefined && div !== null) {
            let client = window.innerHeight;
            //let top = div.offsetTop; //this is the offset relative to the parent, not the absolute position within the browser client area
            //let top = this.getOffset(div).top;
            let top = div.getBoundingClientRect().top;

            //the bottom should be 16 pixels up from the bottom of the interior of the browser window
            let height = Math.max(200, client - top - 16);

            return height + "px";
        }

        return "200px";
    }

    get itemFormHeight(): string {
        let div = document.getElementById("item-form");
        if (div) {
            let top = div.getBoundingClientRect().top;
            let client = window.innerHeight;
            let height = client - top;
            return height + "px";
        }

        return "200px";
    }

    buildItemRows(items: Item[]) {
        //this.itemRows.clear();
        this.itemRows = [];

        if (items) {
            items.forEach(item => {
                const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);

                this.itemRows.push(itemRow);
            });
        }

        // because itemsrows is replaced rather than cleared, we have to recreate this test
        // must use library's items or duplicate code check may fail for filtered items
        this.testItemUniqueItemCode = new TestCollectionField<Item>(this.library.items, (item: Item, code: string) => item.code === code);
    }

    // return true if a new row was added
    public addItemRow(item: Item): boolean {
        const fieldNameToSetFocusOnNew = nameof<Item>("code");
        let itemRowNew: ItemRow;
        let itemRowError: ItemRow;
        let elementIdFocus: string;
        let addedNewRow = false;

        // scan the items looking for an existing new item or an existing in-error-state item
        for (const itemRowScan of this.itemRows) {
            if (!itemRowScan.item.code) {
                itemRowNew = itemRowScan;
                elementIdFocus = ItemFormItemRowComponent.generateElementId(itemRowScan, fieldNameToSetFocusOnNew);
                break;
            }

            if (itemRowScan.errorIds.length > 0) {
                itemRowError = itemRowScan;
                elementIdFocus = itemRowScan.errorIds[itemRowScan.errorIds.length - 1]; // last id added
                break;
            }
        }

        // if no existing new or errorstate item, proceed with doing the new
        if (!itemRowNew && !itemRowError) {

            itemRowNew = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);

            // get element id of new item code field
            elementIdFocus = ItemFormItemRowComponent.generateElementId(itemRowNew, fieldNameToSetFocusOnNew);

            // collapse any existing expanded row
            if (this.expanded.itemRow) {
                //this.itemRowService.collapsedRow = this.expanded.itemRow;
                //this.expanded.itemRow.isExpanded = false;
                this.expanded.itemRow = undefined;
            }

            // expand the new row
            this.expanded.itemRow = itemRowNew;
            //this.expanded.itemRow.isExpanded = true;
            //this.itemRowService.expandedItemRow = this.expanded.itemRow;

            itemRowNew.showTheseCostCenters(this.currentCostCentersSelected);

            this.updateItemRows(itemRowNew);
            addedNewRow = true;
        }

        // set focus on either the new item that existsed, or the new item that was created, or on the error state field
        if (elementIdFocus) {
            this.focusHelper.requestFocusOnId(elementIdFocus);
        }

        return addedNewRow;
    }

    // Still need the string part?
    public deleteItemRow(itemIdOrRow: string | ItemRow) {
        let itemRow: ItemRow;

        if (itemIdOrRow instanceof ItemRow)
            itemRow = itemIdOrRow;
        else
            itemRow = this.itemRows.firstOrDefault(ir => ir.id === itemIdOrRow);

        if (itemRow) {
            if (!itemRow.item.isNewRow) {
                this.itemService.delete(itemRow.id).subscribe(
                    () => {
                        this.onItemRowDeleted(itemRow);
                    },
                    error => console.log("TODO: Handle error", error)
                );
            } else {
                this.onItemRowDeleted(itemRow);
            }
        }
    }

    private onItemRowDeleted(itemRow: ItemRow) {
        // we want to move the focus to the next item, so find out where we are now
        let index = this.itemRows.indexOf(itemRow);

        this.itemRows.remove(itemRow);
        this._library.items.remove(itemRow.item);

        this.updateItemRows(undefined);

        // if the deleted row was the last row, we will put the focus on the previous row
        if (index >= this.itemRows.length)
            index = this.itemRows.length - 1;

        // if we have a legit new row index to focus on, proceed
        if (index >= 0 && index < this.itemRows.length) {
            const itemRowFocus = this.itemRows[index];

            if (itemRowFocus) {
                // set the focus to the description input elelment on the appropriate item
                const fieldNameToSetFocusOn = nameof<Item>("description");
                this.focusHelper.requestFocusOnId(ItemFormItemRowComponent.generateElementId(itemRowFocus, fieldNameToSetFocusOn));
            }
        }

        // Show snackbar for existing items only
        if (!itemRow.item.isNewRow){
            const locMsg = this.translation.translate('itemsContainer.snackbar.itemDeleted').replace("[[0]]", itemRow.item.code);
            this.showSnackbar(locMsg, SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: itemRow.item });
        }
        else if (this.cloneItem && this.cloneItem === itemRow.item) {
            this.cloneItem = undefined;
        }

        this.itemDeleted.emit(itemRow.item);

        if (this.expanded.itemRow) {
            this.expanded.itemRow = null;
        }
    }

    public onItemDeleted(deletion: { itemRow: ItemRow, item: Item | CostItem }) {
        if (deletion.item instanceof CostItem) {
            //alert(`pretend we saved-to-persist the deletion of the CostType '${deletion.item.costType.name}' of the item '${deletion.itemRow.item.description}'`); 
        }

        if (deletion.item instanceof Item) {
            //alert(`pretend we saved-to-persist the deletion item '${deletion.item.description}'`); 
            this.deleteItemRow(deletion.itemRow);
        }
    }

    public onItemAdded(addition: { itemRow: ItemRow, item: Item | CostItem }) {
        if (addition.item instanceof CostItem) {
            //alert(`pretend we saved-to-persist the addition of the CostType '${addition.item.costType.name}' of the item '${addition.itemRow.item.description}'`); 
        }

        if (addition.item instanceof Item) {
            // we don't handle this here, actually.  The item gets created on fieldChange of the uniqe key (item code)       
        }
    }

    public onItemExpandedOrCollapsed(changed: { itemRow: ItemRow, isExpanded: boolean }) {
        this.buildItemRows(this.library.items);
        if (!changed.isExpanded) {
            // Focus on icon of collapsed row
            setTimeout(() => {
                let element = document.getElementById(`irc${changed.itemRow.id}:expand-collapse`);

                if (element) {
                    element.focus()
                }
            }, 250);
        }
        /*
        let test = false;
        
        if (test)
            return;

        // unfortunately, changes to an expanded item do not get refreshed to the collapsed HTML elments, so we need to clone the item to force angular's hand  
        if ( ! changed.isExpanded) {
                const index = this.itemRows.findIndex(ir => ir.id === changed.itemRow.id);
                if (index >= 0) {
                const oldItemRow = this.itemRows[index];
                let comp = ItemFormItemRowComponent.generateElementId(oldItemRow, "");
                    const cloned = new ItemRow(changed.itemRow.item, oldItemRow.collections, oldItemRow.jobCostCategoryWbsItems);
                    Object.assign(cloned, oldItemRow);
                    this.itemRows[index] = cloned;
                }
            }*/
    }

    public onItemDuplicated(clone: { itemRow: ItemRow, item: Item | CostItem }) {
        if (clone.item instanceof CostItem) {
            console.log("TODO: Duplicate cost item?")
        }

        if (clone.item instanceof Item) {
            this.duplicateItemRow(clone.itemRow);
        }
    }

    // Still need the string part?
    private duplicateItemRow(itemIdOrRow: string | ItemRow) {
        let itemRow: ItemRow;

        if (itemIdOrRow instanceof ItemRow)
            itemRow = itemIdOrRow;
        else
            itemRow = this.itemRows.firstOrDefault(ir => ir.id === itemIdOrRow);

        if (itemRow) {
            //const cloneDto = new ItemDto();
            //Object.assign(cloneDto, itemRow.item.dto);
            //cloneDto.id = !this.library.isSampleLib? undefined : itemRow.id + " clone";
            //cloneDto.code = undefined;

            this.cloneItem = new Item();
            Object.assign(this.cloneItem, itemRow.item);
            this.cloneItem.id = undefined; //Guid.create().toString();
            this.cloneItem.code = undefined;

            this.cloneItem.costs = {};
            Object.keys(itemRow.item.costs).forEach(key => {
                const costItem = new CostItem();
                Object.assign(costItem, itemRow.item.costs[key]);
                this.cloneItem.costs[key] = costItem;
            });

            this.cloneItem.wbses = {};
            Object.keys(itemRow.item.wbses).forEach(key => {
                const wbsItem = new WbsItem();
                Object.assign(wbsItem, itemRow.item.wbses[key]);
                this.cloneItem.wbses[key] = wbsItem;
            });

            // Add it to lib
            this._library.items.push(this.cloneItem);

            // add it to the UI
            this.addItemRow(this.cloneItem);
        }
    }

    // Remember clone item to show snackbar after clicking Duplicate menu
    private cloneItem: Item;

    public onItemFieldChanged(change: { itemRow: ItemRow, item: Item | CostItem | GrandCostItem, values: object }) {
        if (change.values && change.values["id"]) {
            if (!this.cloneItem) {
                this.showSnackbar(this.translation.translate('itemsContainer.snackbar.itemAdded'), SnackbarEntryActionType.None, undefined);
            }
            else if (change.item === this.cloneItem) {
                const locMsg = this.translation.translate('itemsContainer.snackbar.itemDuplicated');
                this.showSnackbar(locMsg, SnackbarEntryActionType.None, undefined);
                this.cloneItem = undefined;
            }
        }

        // Relay the message
        this.fieldChanged.emit(change);
        /*
        const nameof = <T>(name: keyof T) => name;   
        const msgArg = JSON.stringify(change.values);
        // TODO: save the change
        if (change.item instanceof Item) {
            alert(`pretend we saved-to-persist the change '${msgArg}' of item '${change.item.description}'`); 
            if (change.values.hasOwnProperty("code")) {
                if (change.item.id === undefined) {
                    // TODO: this is where we persist the item
                    change.item.id = "abc123"; // pretend we have id now
                }
            }    
        }
        else if (change.item instanceof CostItem) {
            const costType = change.item.costType;
            const costCenter = change.item.costCenter;
            if (costCenter)
                alert(`pretend we saved-to-persist the change '${msgArg}' of costType '${costType.name}' of costCenter '${costCenter.name}' of item '${change.itemRow.item.description}'`); 
            else
                alert(`pretend we saved-to-persist the change '${msgArg}' of costType '${costType.name}' of item '${change.itemRow.item.description}'`); 
        }
        */
    }

    public filterCostCenters(costCenters?: CostCenter[]) {
        this.currentCostCentersSelected = costCenters;

        this.itemRows.forEach(itemRow => {
            itemRow.showTheseCostCenters(costCenters);
        });
    }

    public filterWbsTypes(wbsTypes?: WbsType[]) {
        this.itemRows.forEach(itemRow => {
            itemRow.showTheseWbsTypes(wbsTypes);
        });
    }

    itemsFiltered(items: Item[]) {
        this.buildItemRows(items);
    }

    public costCenterAdded(costCenter: CostCenter) {
        this.currentCostCentersSelected.push(costCenter);

        this.itemRows.forEach(itemRow => {
            if (!itemRow.item.isNewRow)
                this.costCenterAddToItem(itemRow, costCenter);
        });
    }

    // this really should be somewhere else, but for now this will do
    public costCenterAddToItem(itemRow: ItemRow, costCenter: CostCenter) {
        const item = itemRow.item
        const costTypesInUse: CostType[] = [];
        const patch = new JsonPatch();

        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            if (!costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });

        costTypesInUse.forEach(costType => {
            const costPath = FieldUtils.composeCostPath(costType, costCenter);
            const costDto = {};
            costDto[nameof<CostDto>("costTypeId")] = costType.id;
            costDto[nameof<CostDto>("costCenterId")] = costCenter.id;

            patch.add(costPath, costDto);
        });

        // send all the updates in one go.  The service should return success when it has saved everything successfully
        // TODO: Ask API to do it like it did for remove
        this.itemService.update(item.id, patch).subscribe(() => {
            costTypesInUse.forEach(costType => {
                const costKey = FieldUtils.composeCostKey(costType, costCenter);
                const costItem = new CostItem();
                costItem.costType = costType;
                costItem.costCenter = costCenter;
                itemRow.item.costs[costKey] = costItem;
            });

            itemRow.addCostCenterToShow(costCenter);
            itemRow.loadItemRowCostItems();
            itemRow.loadItemRowGrandCostItems();
        },
            error => {
                // TODO: show error state
                console.log("error updating cost " + error);
            });
    }

    public costCenterRenamed(costCenter: CostCenter, oldName: string) {
        this.itemRows.forEach(itemRow => {
            this.costCenterRenameInItem(itemRow, costCenter, oldName);
        });
    }

    // this really should be somewhere else, but for now this will do
    public costCenterRenameInItem(itemRow: ItemRow, costCenter: CostCenter, oldName: string) {
        const newName = costCenter.name;
        console.log("b4", itemRow.item.costs)
        const item = itemRow.item
        const costTypesInUse: CostType[] = [];
        
        // figure out which cost types are in use for this item
        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            console.log("costCenterRenameInItem", key, costItem)
            if (!costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });

        /*const patch = new JsonPatch();
        // create patches for each rename - dictionary keys are not renamable, so
        // we create a new entry using the old one and delete the old one
        costTypesInUse.forEach(costType => {
            const costKey = FieldUtils.composeCostKey(costType, oldName);
            const costs = itemRow.item.costs[costKey];
            if (costs) {
                const costPathOld = FieldUtils.composeCostPath(costType, oldName);
                const costPathNew = FieldUtils.composeCostPath(costType, newName);
                //const costsDto = costs.toDto();
                //patch.remove(costPathOld);            
                //patch.add(costPathNew, costsDto);

                //TODO test this
                patch.move(costPathNew, costPathOld);
            }
        });*/

        // send all the updates in one go.  The service should return success when it has saved everything successfully
        /*this.itemService.update(item.id, patch).subscribe(
            nullReturned => {*/
                costTypesInUse.forEach(costType => {
                    const costKeyOld = FieldUtils.composeCostKey(costType, oldName);
                    const costKeyNew = FieldUtils.composeCostKey(costType, newName);

                    // move the data in the viewmodels
                    console.log(costKeyOld, costKeyNew, itemRow.item.costs[costKeyOld])
                    itemRow.item.costs[costKeyNew] = itemRow.item.costs[costKeyOld];
                    delete (itemRow.item.costs[costKeyOld]);
                });
                console.log("itemRow.item.costs", itemRow.item.costs)

                itemRow.loadItemRowCostItems();
                itemRow.loadItemRowGrandCostItems();
            /*},
            error => {
                // TODO: show error state
                console.log("error updating cost " + error);
            });*/
    }

    public costCenterDeleted(name: string) {
        if (name) {
            let costCenter = this.currentCostCentersSelected.firstOrDefault(ct => ct.name == name);
            if (costCenter)
                this.currentCostCentersSelected.remove(costCenter);
        }

        this.itemRows.forEach(itemRow => {
            this.costCenterDeleteFromItem(itemRow, name);
        });
    }

    // this really should be somewhere else, but for now this will do
    public costCenterDeleteFromItem(itemRow: ItemRow, name: string) {
        const item = itemRow.item
        const costTypesInUse: CostType[] = [];

        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            if (!costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });

        costTypesInUse.forEach(costType => {
            const costKey = FieldUtils.composeCostKey(costType, name);
            delete (itemRow.item.costs[costKey]);
        });

        itemRow.loadItemRowCostItems();
        itemRow.loadItemRowGrandCostItems();
    }

    // Snackbar stuff
    public showSnackbar(message: string, actionType: SnackbarEntryActionType, data: any) {
        this.snackbarService.show("items-container", SnackbarEntryMessageType.Success, message, actionType, data => this.onSnackbarUndo(data), data);
    }

    public showSnackbarError(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, action: ((data) => void) | undefined = undefined, data: any = undefined) {
        this.snackbarService.show("items-container", SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => { if (action) action(data); }, data);
    }

    private onSnackbarUndo(data: any) {
        if (data.action == MoreKeys.Delete) {
            // Restore soft-deleted
            this.itemService.restore(data.item.id).subscribe(
                () => this.onItemRestored(data.item),
                // TODO: Call showSnackbarError?
                error => console.log("Error restoring item " + data.item.id, error)
            );
        }
    }

    private onItemRestored(item: Item) {
        item.pendingDelete = false;
        this._library.items.push(item);

        const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);
        this.updateItemRows(itemRow);

        // Tell others that the item is restored in DB. notice restored below
        this.fieldChanged.emit({ itemRow: undefined, item: item, values: { fieldName: "id", newValue: item.id, restored: true } });
    }

    private updateItemRows(itemRowAdded: ItemRow) {
        // CdkVirtualForOf does not seem to listen to changes in the contents of the list...
        //this.itemRows.push(itemRow);

        // ...so for the moment we are just replacing the whole list.  not ideal.
        const copiedList = this.itemRows.concat(itemRowAdded ? [itemRowAdded] : []);
        this.itemRows = copiedList;
        this.testItemUniqueItemCode = new TestCollectionField<Item>(this.library.items, (item: Item, code: string) => item.code === code);

        this.padContentWrapper();
    }

    costCenterSwitched(costCenter: CostCenterVM, oldName: string) {
        this.itemRows.forEach(itemRow => {
            this.costCenterSwitchInItem(itemRow, costCenter, oldName);
            Object.keys(itemRow.item.costs).forEach(key => {
                itemRow.costItemUpdatedSubject.next({ item: itemRow.item.costs[key], fieldName: Item.KeyCostCenterId });
            });

            itemRow.grandCostItems.forEach(gci => {
                gci.costCenter = costCenter;
                itemRow.grandCostItemUpdatedSubject.next({ item: gci, fieldName: Item.KeyCostCenterId });
            });
        });
    }

    private costCenterSwitchInItem(itemRow: ItemRow, costCenter: CostCenter, oldName: string) {
        const newName = costCenter ? costCenter.name : undefined;
        const item = itemRow.item
        const costTypesInUse: CostType[] = [];

        // figure out which cost types are in use for this item
        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            if (!costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });

        costTypesInUse.forEach(costType => {
            const costKeyOld = FieldUtils.composeCostKey(costType, oldName);
            const costKeyNew = FieldUtils.composeCostKey(costType, newName);

            // move the data in the viewmodels
            itemRow.item.costs[costKeyNew] = itemRow.item.costs[costKeyOld];
            delete (itemRow.item.costs[costKeyOld]);

            itemRow.item.costs[costKeyNew].costCenter = costCenter;
        });
    }

    private contentWrapper: HTMLDivElement;

    private padContentWrapper() {
        if (this.contentWrapper) {
            const n = this.library.items.length > 0 ? this.library.items.length : 1;
            // 64 = row height
            const total = n * 64;
            if (total < this.contentWrapper.parentElement.clientHeight) {
                this.contentWrapper.style.minHeight = (total + 200) + "px"; // 200 = height of CT dropdown
            }
        }
    }

    onScroll() {
        TwineCommon.hideDropdownOnScroll();
    }
}

export class Expanded {
    itemRow: ItemRow = null;
    //scrollY: number = 0;

    get isExpanded(): boolean {
        return this.itemRow != undefined;
    }
}

// This is just an idea for testing collections, e.g managing special unique key fields on a collection
export class TestCollectionField<T> {
    constructor(private collection: T[], private match: (element: T, match: string | number) => boolean) {
    }

    public isUnique(item: T, value: string | number): boolean {
        for (const element of this.collection) {
            if (item !== element && this.match(element, value)) {
                return false;
            }
        }

        return true;
    }


    public allThatMatch(value: string | number): T[] {
        const elements: T[] = [];
        for (const element of this.collection) {
            if (this.match(element, value))
                elements.push(element);
        }

        return elements;
    }
}