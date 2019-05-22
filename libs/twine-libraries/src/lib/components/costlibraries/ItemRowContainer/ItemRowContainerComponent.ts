import { Component, Input, Output, EventEmitter, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { ItemColumn, Selected } from "../ItemsContainer/ItemsContainerComponent";
import { DropdownItem } from '../../../common/BaseDropdown';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { RowHelper, RowHelperColors } from '../../../utils/row-helper/row-helper';
import { CostLibraryItemService } from "libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service";

@Component({
    selector: "item-row-container",
    templateUrl: "./ItemRowContainerComponent.html",
    styleUrls: [
        "./ItemRowContainerComponent.css"
    ]
})
export class ItemRowContainerComponent {
    private itemUpdateSub: any;

    // Mainly for test
    @ViewChild(TabsComponent) tabsComp: TabsComponent;

    @Input() isExpanded: boolean = false;

    @Input() library: LibraryDataVM;
    @Input() item: ItemVM;
    @Input() itemColumns: ItemColumn[];
    @Input() selected: Selected;
    @Output() changedItemField = new EventEmitter<any>();

    menuItems: DropdownItem[] = [];

    constructor(private rowHelper: RowHelper, private itemService: CostLibraryItemService){}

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

    ngOnDestroy() {
        if (this.itemUpdateSub)
          this.itemUpdateSub.unsubscribe();
      }
    
    onExpandCollapseClick() {
        //this.isExpanded = !this.isExpanded;
        //this.isSelected = true;
        //this.selected.item = this.isExpanded ? this.item : null;

        if (! this.selected.item) {
            let div = document.getElementById("items-list");
            let scrollTop = div.scrollTop;
            //this.selected.scrollY = scrollTop;
            this.selected.item = this.item;
        }
        else {
            this.selected.item = null;
        }
    }

    //this is a fix (hack) for angular virtual scroll not refreshing the items list after adding a new item to it
    refreshLibrary(old: LibraryDataVM): LibraryDataVM {
        let lib = new LibraryDataVM();

        //duplicate the library
        for (const key in old) {
            if (old.hasOwnProperty(key)) {
                lib[key] = old[key];
            }
        }

        //duplicate the items list
        lib.items = [];
        for (const key in old.items) {
            if (old.items.hasOwnProperty(key)) {
                //duplicate the item
                let olditem = old.items[key];
                let item = new ItemVM();
                for (const key2 in olditem) {
                    if (olditem.hasOwnProperty(key2)) {
                        item[key2] = olditem[key2];
                    }
                }
                lib.items[key] = item;
            }
        }
    
        return lib;
    }

    saveChange(field) {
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
                this.itemUpdateSub = this.itemService.updateCostLibraryItem(values).subscribe(data => {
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

    moreClicked(key: string) {
        console.log(`moreClicked: ${key}, ${this.id}`);
    }

    onMouseEnter() {
        this.rowHelper.hoveringRow = this.item;
    }

    onMouseLeave() {
        this.rowHelper.hoveringRow = undefined;
    }

    get bgColor(){
        if (this.rowHelper.isHiliting(this.item))
            return RowHelperColors.hilite;
        if (this.rowHelper.isHovering(this.item))
            return RowHelperColors.hover;
        return RowHelperColors.default;
    }
}
