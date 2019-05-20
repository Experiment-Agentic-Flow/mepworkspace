import { Component, Input, Output, EventEmitter, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { ItemColumn, Selected } from "../ItemsContainer/ItemsContainerComponent";
import { DropdownItem } from '../../../common/BaseDropdown';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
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
export class ItemRowContainerComponent {
    // Mainly for test
    @ViewChild(TabsComponent) tabsComp: TabsComponent;

    @Input() isExpanded: boolean = false;

    @Input() library: LibraryDataVM;
    @Input() item: ItemVM;
    @Input() itemColumns: ItemColumn[];
    @Input() selected: Selected;
    @Output() changedItemField = new EventEmitter<any>();

    menuItems: DropdownItem[] = [];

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

    constructor(private rowHelper: RowHelper){}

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

    saveChange(field) {
        var cell = document.getElementById(this.item.id + "." + field);
        if (cell) {
            var before = this.item[field];
            var after = cell.innerHTML;
            if (before != after) {
                //todo: save the change
                if (!cell.innerText)
                    after = " ";
                //console.log(after);
                after = after.replace(/&lt;/g, "<");
                after = after.replace(/&gt;/g, ">");
                console.log(after);
                //this.item[field] = after;
                
                let values = {id: this.item.id};
                values[field] = after;
                
                this.changedItemField.emit(values);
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
