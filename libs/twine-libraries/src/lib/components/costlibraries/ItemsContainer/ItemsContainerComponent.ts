import { Component, Input, ViewChild, OnInit, OnChanges, AfterViewChecked, ChangeDetectorRef } from "@angular/core"
import { Guid } from 'guid-typescript';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem} from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { ItemRow, GrandCostItem } from "../ItemRowContainer/item-row";
import { ItemFormItemRowComponent } from "../item-form-item-row/item-form-item-row.component"
import { LocalizationManager } from "../../../common/localization/LocalizationManager"
import { SnackbarService } from "../../../common/snackbar/SnackbarService"
import { SnackbarEntryMessageType, SnackbarEntryActionType } from "../../../common/snackbar/SnackbarEntry"
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { RowHelper } from '../../../utils/row-helper/row-helper';
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { FieldUtils } from "../../../utils/fieldutils/fieldutils";
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostDto } from "apps/twineui/src/app/dto/cost";

@Component({
    selector: "items-container",
    templateUrl: "./ItemsContainerComponent.html",
    styleUrls: [
        "./ItemsContainerComponent.css"
    ]
})

export class ItemsContainerComponent implements OnInit,  AfterViewChecked {
    
    private _library: LibraryDataVM
    @Input() 
    set library(lib: LibraryDataVM) {
        this._library = lib;
        this.initializeForNewLibrary();
    }
    get library(): LibraryDataVM {
        return this._library;
    }
    public itemRows: ItemRow[] = [];
    public testItemUniqueItemCode: TestCollectionField<ItemRow>
    public jobCostCategoryWbsItems: WbsItem[] = [];
    //public formulas: {id: string, name: string}[] = [];
    public itemColumnInfos: {fieldName: string, fieldDisplayName: string, width: number}[] = [
        //{fieldName: "id", fieldDisplayName: "id", width: 100},
        {fieldName: "code", fieldDisplayName: "Item Code", width: 150},
        {fieldName: "description", fieldDisplayName: "Description", width: 500},
        {fieldName: "takeoffUnit", fieldDisplayName: "Takeoff Unit", width: 150},
        {fieldName: "formulaId", fieldDisplayName: "Formula", width: 250},
        {fieldName: "costTypes", fieldDisplayName: "Cost Types", width: 250},
    ];
  
    private _focusOnId: string; // when this value is truthy, calls to ngAfterViewChecked() will (try to) move the focus to the element with this id

    selected : Selected = new Selected();

    itemColumns: ItemColumn[] = [
        {field: "code", name: "Item Code", width: "100px"},
        {field: "description", name: "Description", width: "370px"},
        {field: "takeoffUnit", name: "Unit", width: "130px"},
        {field: "partNumber", name: "Part #", width: "100px"},
        {field: "priceCode", name: "Price Code", width: "100px"},
        {field: "note", name: "Note", width: "300px"},
    ];

    private nameof = <T>(name: keyof T) => name;
  
    constructor(private changeDetectionRef: ChangeDetectorRef, private rowHelper: RowHelper, private itemService: CostLibraryItemService,
        private readonly snackbarService: SnackbarService) {
        this.rowHelper.reset();
    }

    private initializeForNewLibrary() {
        const jobCostCategoryWbsType = this.library.wbsTypes? this.library.wbsTypes.firstOrDefault(wt => wt.isJobCostCategory) : undefined;
        
        if (jobCostCategoryWbsType)
            this.jobCostCategoryWbsItems = jobCostCategoryWbsType.wbses || [];

        // TODO: remove this mock data a some point
        if ( ! this.library.formulas || this.library.formulas.length === 0) {
            this.library.formulas = [];
            this.library.formulas.push({id: "1", name: "Slab Area"});
            this.library.formulas.push({id: "2", name: "Slab Volume"});
        }

        this.buildItemRows();

        this.testItemUniqueItemCode = new TestCollectionField<ItemRow>(this.itemRows, (itemRow: ItemRow, code: string) => itemRow.item.code === code);
    }

    ngOnInit() {
        //this.initializeForNewLibrary();
    }

    ngAfterViewChecked() {
        if (this._focusOnId) {
            let id = this._focusOnId;
            this._focusOnId = "";
            let element = document.getElementById(id);
            if (element)
                element.focus();
        }
    }

    get itemsHeight(): string {
        let div = document.getElementById("items-list");
        if (div) {
            /*
            if (this.selected.scrollY != 0) {
                div.scrollTop = this.selected.scrollY;
                //console.log("setting scrollTop to " + this.selected.scrollY);
                this.selected.scrollY = 0;
            }
            */

            let top = div.offsetTop;
            let client = window.innerHeight;
            let height = client - top - 128;
            if (height < 200) {
                return "200px";
            }
            else {
                //console.log("setting items-list height to " + height);
                return height + "px";
            }
        }

        //console.log("setting items-list height to 200px");
        return "200px";
    }

    get itemFormHeight(): string {
        let div = document.getElementById("item-form");
        if (div) {
        let top = div.offsetTop;
        let client = window.innerHeight;
        let height = client - top - 128;
        //console.log("setting item-form height to " + height);
        return height + "px";
        }

        //console.log("setting item-form height to 200px");
        return "200px";
    }

    buildItemRows() {
        //this.itemRows.clear();
        this.itemRows = [];

        if (this.library.items){
            this.library.items.forEach( item => {
                const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);
                
                this.itemRows.push(itemRow);
            });
        }
    }


    public setFocusOnId(id: string) {
        this._focusOnId = id;
    }

    public addItemRow(item: Item) {
        let someItemRowWasExpanded: ItemRow;
        let someItemRowWasSelected: ItemRow;
        for (const ir of this.itemRows){
            //if (ir.isExpanded) {
            //    someItemRowWasExpanded = ir;
            //}
            if (ir.isSelected) {
                someItemRowWasSelected = ir;
            }

            if (someItemRowWasExpanded && someItemRowWasExpanded)
                break;
        }

        const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);
        this.updateItemRows(itemRow);
        
        if (someItemRowWasSelected) {
            someItemRowWasSelected.isSelected = false;

            itemRow.isSelected = true;
            this.selected.itemRow = itemRow;
        }

        if (someItemRowWasExpanded) {
        //    someItemRowWasSelected.isExpanded = false;
        //
        //    itemRow.isExpanded = true;
        }

        // set the focus to the desired input elelment on this item
        const fieldNameToSetFocusOn = this.nameof<Item>("code");
        this.setFocusOnId(ItemFormItemRowComponent.generateElementId(itemRow, fieldNameToSetFocusOn));
    }

    // Still need the string part?
    public deleteItemRow(itemIdOrRow: string | ItemRow) {
        let itemRow: ItemRow;
        
        if (itemIdOrRow instanceof ItemRow)
            itemRow = itemIdOrRow;
        else
            itemRow = this.itemRows.firstOrDefault(ir => ir.id === itemIdOrRow);     

        if (itemRow) {
            if (!this.library.isSampleLib && !itemRow.item.isNewRow){
                this.itemService.delete(itemRow.id).subscribe(
                    () => this.onItemRowDeleted(itemRow),
                    error => console.log("TODO: Handle error", error)
                );
            } else {
                //alert(`pretend we saved-to-persist the removal of the row '${itemRow.item.description}'`); 
                this.onItemRowDeleted(itemRow);
            }
        }
    }

    private onItemRowDeleted(itemRow: ItemRow){
        // we want to move the focus to the next item, so find out where we are now
        let index = this.itemRows.indexOf(itemRow);

        this.itemRows.remove(itemRow);
        this._library.items.remove(itemRow.item);

        this.updateItemRows(undefined);

        // if the deleted row was the last row, we will put the focus on the previous row
        if (index >= this.itemRows.length)
            index = this.itemRows.length-1;

        // if we have a legit new row index to focus on, proceed
        if (index >= 0 && index < this.itemRows.length) {
            const itemRowFocus =  this.itemRows[index]; 
            
            if (itemRowFocus) {
                // set the focus to the description input elelment on the appropriate item
                const fieldNameToSetFocusOn = this.nameof<Item>("description");
                this.setFocusOnId (ItemFormItemRowComponent.generateElementId(itemRowFocus, fieldNameToSetFocusOn));
            }
        }

        // Show snackbar for existing items only
        if (!itemRow.item.isNewRow)
            this.showSnackbar("ItemsContainerComponent_ItemDeleted", [itemRow.item.code], SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: itemRow.item });
    }

    public itemDeleted(deletion: {itemRow: ItemRow, item: Item | CostItem}) {
        if (deletion.item instanceof CostItem) {
            //alert(`pretend we saved-to-persist the deletion of the CostType '${deletion.item.costType.name}' of the item '${deletion.itemRow.item.description}'`); 
        }

        if (deletion.item instanceof Item) {
            //alert(`pretend we saved-to-persist the deletion item '${deletion.item.description}'`); 
            this.deleteItemRow(deletion.itemRow);
        }
    }

    public itemAdded(addition: {itemRow: ItemRow, item: Item | CostItem}) {
        if (addition.item instanceof CostItem) {
            //alert(`pretend we saved-to-persist the addition of the CostType '${addition.item.costType.name}' of the item '${addition.itemRow.item.description}'`); 
        }

        if (addition.item instanceof Item) {
            // we don't handle this here, actually.  The item gets created on fieldChange of the uniqe key (item code)       
        }
    }

    public itemDuplicated(clone: {itemRow: ItemRow, item: Item | CostItem}) {
        if (clone.item instanceof CostItem) {
            console.log("TODO: Duplicate cost item?")
        }

        if (clone.item instanceof Item) {
            this.duplicateItemRow(clone.itemRow);
        }
    }

    // Still need the string part?
    private duplicateItemRow(itemIdOrRow: string | ItemRow){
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

            const cloneItem = new Item();
            Object.assign(cloneItem, itemRow.item);
            cloneItem.id = Guid.create().toString();
            cloneItem.code = undefined;

            cloneItem.costs = {};
            Object.keys(itemRow.item.costs).forEach(key => {
                const costItem = new CostItem();
                Object.assign(costItem, itemRow.item.costs[key]);
                cloneItem.costs[key] = costItem;
            });
            
            cloneItem.wbses = {};
            Object.keys(itemRow.item.wbses).forEach(key => {
                const wbsItem = new WbsItem();
                Object.assign(wbsItem, itemRow.item.wbses[key]);
                cloneItem.wbses[key] = wbsItem;
            });

            // Add it to lib
            this._library.items.push(cloneItem);
            
            // add it to the UI
            this.addItemRow(cloneItem);

            this.showSnackbar("ItemsContainerComponent_ItemDuplicated", [], SnackbarEntryActionType.None, undefined);
        }
    }

    public fieldChanged(change: {itemRow: ItemRow, item: Item | CostItem | GrandCostItem, values: object}) {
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
        this.itemRows.forEach( itemRow => {
            itemRow.showTheseCostCenters(costCenters);
        });
    }
    
    public filterWbsTypes(wbsTypes?: WbsType[]) {
        this.itemRows.forEach( itemRow => {
            itemRow.showTheseWbsTypes(wbsTypes);
        });
    }

    public costCenterAdded(costCenter: CostCenter) {
        this.itemRows.forEach( itemRow => {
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
            if ( ! costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });
        
        costTypesInUse.forEach(costType => {
            const costPath = FieldUtils.composeCostPath(costType, costCenter);
            const costDto = {};
            costDto[this.nameof<CostDto>("costTypeId")] = costType.id;
            costDto[this.nameof<CostDto>("costCenterId")] = costCenter.id;

            patch.add(costPath, costDto);
        });
 
         // send all the updates in one go.  The service should return success when it has saved everything successfully
        this.itemService.update(item.id, patch).subscribe(nullReturned => {
            costTypesInUse.forEach(costType => {
                const costPath = FieldUtils.composeCostPath(costType, costCenter);
                const costItem = new CostItem();
                costItem.costType = costType;
                costItem.costCenter = costCenter;
                itemRow.item.costs[costPath] = costItem;
            });
                    
            itemRow.loadItemRowCostItems();            
        },
        error => {
            // TODO: show error state
            console.log("error updating cost " + error);
        });
    }

    public costCenterRenamed(costCenter: CostCenter, oldName: string) {
        this.itemRows.forEach( itemRow => {
            this.costCenterRenameInItem(itemRow, costCenter, oldName);
        });
    }

    // this really should be somewhere else, but for now this will do
    public costCenterRenameInItem(itemRow: ItemRow, costCenter: CostCenter, oldName: string) {
        const newName = costCenter.name;
        const item = itemRow.item
        const costTypesInUse: CostType[] = [];
        const patch = new JsonPatch();

        // figure out which cost types are in use for this item
        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            if ( ! costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });
        
        // create patches for each rename - dictionary keys are not renamable, so
        // we create a new entry using the old one and delete the old one
        costTypesInUse.forEach(costType => {
            const costPathOld = FieldUtils.composeCostPath(costType, oldName);
            const costPathNew = FieldUtils.composeCostPath(costType, newName);
            const costs = itemRow.item.costs[costPathOld];
            if (costs) {
                //const costsDto = costs.toDto();
                //patch.replace(costPathOld, null);            
                //patch.replace(costPathNew, costsDto);
                //itemRow.item.costs[costPathNew] = itemRow.item.costs[costPathOld];

                patch.move(costPathNew, costPathOld);            
            }
        });

         // send all the updates in one go.  The service should return success when it has saved everything successfully
        this.itemService.update(item.id, patch).subscribe(nullReturned => {
            costTypesInUse.forEach(costType => {
                const costPathOld = FieldUtils.composeCostPath(costType, oldName);
                const costPathNew = FieldUtils.composeCostPath(costType, newName);

                // move the data in the viewmodels
                itemRow.item.costs[costPathNew] = itemRow.item.costs[costPathOld];
                delete(itemRow.item.costs[costPathOld]);
            });
                
            itemRow.loadItemRowCostItems();            
        },
        error => {
            // TODO: show error state
            console.log("error updating cost " + error);
        });
    }

    public costCenterDeleted(name: string) {
        this.itemRows.forEach( itemRow => {
            this.costCenterDeleteFromItem(itemRow, name);
        });
    }

    // this really should be somewhere else, but for now this will do
    public costCenterDeleteFromItem(itemRow: ItemRow, name: string) {
        const item = itemRow.item
        const costTypesInUse: CostType[] = [];
        const patch = new JsonPatch();

        Object.keys(item.costs).forEach(key => {
            const costItem = item.costs[key];
            if ( ! costTypesInUse.includes(costItem.costType))
                costTypesInUse.push(costItem.costType);
        });
        
        costTypesInUse.forEach(costType => {
            const costPath = FieldUtils.composeCostPath(costType, name);
            const costs = itemRow.item.costs[costPath];
            if (costs) {
                //patch.replace(costPath, null);            
                patch.remove(costPath);
            }
        });
 
         // send all the updates in one go.  The service should return success when it has saved everything successfully
        this.itemService.update(item.id, patch).subscribe(nullReturned => {
            costTypesInUse.forEach(costType => {
                const costPath = FieldUtils.composeCostPath(costType, name);
                delete(itemRow.item.costs[costPath]);
            });
                
            itemRow.loadItemRowCostItems();            
        },
        error => {
            // TODO: show error state
            console.log("error updating cost " + error);
        });
    }

    // Snackbar stuff
    public showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
        this.snackbarService.show("items-container", SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
    }

    public showSnackbarError(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, action: ((data) => void) | undefined = undefined, data: any = undefined) {
        this.snackbarService.show("items-container", SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => { if (action) action(data); }, data);
    }

    private onSnackbarUndo(data: any) {
        if (data.action == MoreKeys.Delete){
            // Restore soft-deleted
            if (!this._library.isSampleLib){
                this.itemService.restore(data.item.id).subscribe(
                    () => this.onItemRestored(data.item),
                    // TODO: Call showSnackbarError?
                    error => console.log("Error restoring item " + data.item.id, error)
                );
            } else {
                this.onItemRestored(data.item);
            }
        }
    }

    private onItemRestored(item: Item){
        item.pendingDelete = false;
        this._library.items.push(item);

        const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);
        this.updateItemRows(itemRow);
    }

    private updateItemRows(itemRow: ItemRow){
        // CdkVirtualForOf does not seem to listen to changes in the contents of the list...
        //this.itemRows.push(itemRow);

        // ...so for the moment we are just replacing the whole list.  not ideal.
        const copiedList = this.itemRows.concat(itemRow? [itemRow] : []);
        this.itemRows = copiedList;
    }
}

export class Selected {
  itemRow: ItemRow = null;
  //scrollY: number = 0;
}

export class ItemColumn {
  field: string;
  name: string;
  width: string;
}

// This is just an idea for testing collections, e.g managing special unique key fields on a collection
export class TestCollectionField<T> {
    constructor (private collection: T[], private match: (element: T, match: string | number) => boolean) {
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