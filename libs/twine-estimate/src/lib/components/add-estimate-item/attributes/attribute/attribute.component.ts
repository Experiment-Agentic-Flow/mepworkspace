import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Attribute } from '../models/attribute';
import { WbsDto } from '@hcworkspace/twine-persist';
import { AddEstimateTakeOffItem } from '@hcworkspace/twine-estimate';

@Component({
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit {

    @Input() attribute: Attribute;
    @Input() allWbsDtos: WbsDto[];
    @Input() takeoffItems: AddEstimateTakeOffItem[];
    @Output() removeAttributeEvent = new EventEmitter<string>();

    private _selectedTakeOffItem: AddEstimateTakeOffItem;

    @Input() set selectedTakeOffItemIndex(index: number) {
        if (this.takeoffItems && index >= 0 && index < this.takeoffItems.length) {
            this._selectedTakeOffItem = this.takeoffItems[index];
        }
        else {
            this._selectedTakeOffItem = undefined;
        }

        this.reset();

        if (this._selectedTakeOffItem) {
            let bottomWbsType = this.attribute.wbsTypeHierarchy.last();
            let assignedWbsId = this._selectedTakeOffItem.workBreakDownIds[bottomWbsType.code];
            if (assignedWbsId) {
                this.dropdownVisible = false;
                let assignedWbs = this.allWbsDtos.find(w=>w.id == assignedWbsId);
                if (assignedWbs) {
                    let wbs = assignedWbs;
                    // display the selected item's assigned bottom level wbs in the text input box
                    this.filterText = wbs.code + " " + wbs.name;
                    let level = this.attribute.wbsTypeHierarchy.length;

                    if (level > 1) {
                        // if more than one level, load the bottom level list with siblings
                        this.attribute.wbsItemsList = this.allWbsDtos
                        .filter( w => w.parentWorkBreakDownId == wbs.parentWorkBreakDownId)
                        .sort(this.compareWbs);
                    }

                    //rebuild the drilled path and breadcrumbs
                    while (wbs && level) {
                        --level;
                        this.attribute.drilledWbsItems[level] = wbs;

                        if (level < this.attribute.wbsTypeHierarchy.length - 1) {
                            let breadcrumb = new Breadcrumb();
                            breadcrumb.wbsItem = wbs;
                            breadcrumb.text = "";
                            if (level)
                                breadcrumb.text += " > ";
                            breadcrumb.text += wbs.code + " " + wbs.name;
                            this.breadcrumbs[level] = breadcrumb;
                        }

                        let parentId = wbs.parentWorkBreakDownId;
                        if (parentId) {
                            wbs = this.allWbsDtos.find( w => w.id == parentId);
                        }
                    }
                }
            }
            else {
                this.dropdownVisible = true;
            }
        }

        //console.log("selected takeoff item changed:", this._selectedTakeOffItem ? this._selectedTakeOffItem.description : "no item selected");
    };

    // This caused a circular dependency warning. Can't see why, so I used index of takeoff item instead (above)
    // @Input()
    // set selectedTakeOffItem(item: AddEstimateTakeOffItem) {
    //     this._selectedTakeOffItem = item;
    //     console.log("selected takeoff item changed", item);
    // }

    filterText: string = "";
    breadcrumbs: Breadcrumb[] = [];

    dropdownVisible : boolean = true;
    // get dropdownVisible() : boolean {
    //     return this.attribute.drilledWbsItems.length < this.attribute.wbsTypeHierarchy.length;
    // }

    constructor() { }
  
    ngOnInit() { }
  
    get title(): string {
        let title = this.attribute.wbsType.name;

        //display the assigned wbs
        if (!this.attribute.expanded && this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
            title += ": ";
            if (this.attribute.wbsTypeHierarchy.length > 1)
                title += "> ";
            title += this.attribute.drilledWbsItems.last().code + " " + this.attribute.drilledWbsItems.last().name;
        }

        return title;
    }

    clickTitle() {
        this.attribute.expanded = !this.attribute.expanded;
        if (this.attribute.expanded) {
            //TODO: scroll it to the top
        }
    }

    removeAttribute(event: MouseEvent) {
        this.removeAttributeEvent.emit(this.attribute.wbsType.id);
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    keyUpTrashcan(event: KeyboardEvent) {
        if (event.code == "Enter" || event.code == "Space") {
            this.removeAttribute(undefined);
        }
    }

    keyUpAttribute(event: KeyboardEvent) {
        if (event.code == "Enter" || event.code == "Space") {
            this.attribute.expanded = !this.attribute.expanded;
            if (this.attribute.expanded) {
                window.setTimeout(()=>{
                    let filterTextInput = document.getElementById(this.attribute.wbsType.name + "FilterText");
                    if (filterTextInput)
                        filterTextInput.focus();
                }, 5);
            }
        }
    }

    keyUpDropdownExpandCollapse(event: KeyboardEvent) {
        if (event.code == "Enter" || event.code == "Space") {
            this.dropdownVisible = !this.dropdownVisible;
        }
    }

    onKeyUpTextEdit(event: KeyboardEvent) {
        if (event && event.code == "ArrowDown") {
            this.keyDownWbsList(event, -1);
            this.dropdownVisible = true;
        }
        else if (event && (event.code == "ArrowUp" || event.code == "Tab" || event.key == "Shift")) {
            //trap these and don't do anything
        }
        else {
            this.dropdownVisible = true;
            this.doFilterList(this.filterText);
        }
    }

    doFilterList(searchText: string) {
        searchText = searchText.toLowerCase();
        let indexOfType = Math.min(this.attribute.drilledWbsItems.length, this.attribute.wbsTypeHierarchy.length - 1);
        let wbsType = this.attribute.wbsTypeHierarchy[indexOfType];
        let indexOfParent = this.attribute.drilledWbsItems.length ? this.attribute.drilledWbsItems.length - 1 : -1;
        if (indexOfParent == this.attribute.wbsTypeHierarchy.length - 1)
            indexOfParent = this.attribute.wbsTypeHierarchy.length - 2;
        let parentWbs = indexOfParent >= 0 ? this.attribute.drilledWbsItems[indexOfParent] : null;

        this.attribute.wbsItemsList = this.allWbsDtos
            .filter( 
                w => w.workBreakDownTypeId == wbsType.id &&
                (!parentWbs || w.parentWorkBreakDownId == parentWbs.id) &&
                (!searchText || w.code.toLowerCase().startsWith(searchText) || w.name.toLowerCase().includes(searchText) ||
                    (w.code + " " + w.name).toLowerCase().startsWith(searchText)))
            .sort(this.compareWbs);
    }

    keyDownBreadCrumb(event: KeyboardEvent, index: number) {
        if (event.code == "Enter" || event.code == "Space") {
            this.clickBreadcrumb(index);
        }
    }

    clickBreadcrumb(index: number) {
        if (index < this.breadcrumbs.length) {
            // Clicking any breadcrumb is one way to begin to choose a different wbs,
            // so unassign this wbs from the selected takeoff item until the user selects a bottom level wbs.
            if (this._selectedTakeOffItem) {
                if (this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
                    delete this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code];
                    //console.log("unassign wbs", this.attribute.wbsTypeHierarchy.last().code);
                }
                // if (this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
                //     this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] = undefined;
                //     //console.log("unassign wbs?", this.attribute.wbsTypeHierarchy.last().code);
                // }
            }

            if (index == 0) {
                let topTypeId = this.attribute.wbsTypeHierarchy[0].id;
                this.attribute.wbsItemsList = this.allWbsDtos
                    .filter( w => w.workBreakDownTypeId == topTypeId)
                    .sort(this.compareWbs);
                
                this.filterText = "";
                this.breadcrumbs = [];
                this.attribute.drilledWbsItems = [];
                this.dropdownVisible = true;
            }
            else if (index < this.attribute.wbsTypeHierarchy.length) {
                let wbs = this.breadcrumbs[index - 1].wbsItem;
                this.attribute.wbsItemsList = this.allWbsDtos
                    .filter( w => w.parentWorkBreakDownId == wbs.id)
                    .sort(this.compareWbs);
                
                this.filterText = "";
                this.breadcrumbs.splice(index);
                this.attribute.drilledWbsItems.splice(index);
                this.dropdownVisible = true;
            }
        }
    }

    keyDownWbsList(event: KeyboardEvent, index: number) {

        if (event.code == "Enter" || event.code == "Space") {
            this.clickWbs(index);
        }
        else if (event.code == "ArrowDown") {
            event.preventDefault();
            event.stopPropagation();
            let list = document.getElementById(this.attribute.wbsType.name + "WbsList");
            if (list) {
                let items = list.children;

                if (index < items.length - 1) {
                    let next = items[index + 1] as HTMLElement;
                    if (next) {
                        next.focus();
                    }
                }
            }
        }
        else if (event.code == "ArrowUp") {
            if (index == 0) {
                window.setTimeout(()=>{
                    let filterTextInput = document.getElementById(this.attribute.wbsType.name + "FilterText");
                    if (filterTextInput)
                        filterTextInput.focus();
                }, 200);
            }
            else if (index > 0) {
                event.preventDefault();
                event.stopPropagation();
                let list = document.getElementById(this.attribute.wbsType.name + "WbsList");
                if (list) {
                    let items = list.children;
                    let prev = items[index - 1] as HTMLElement;
                    if (prev) {
                        prev.focus();
                    }
                }
            }
        }
    }

    reset() {
        //reset
        this.attribute.drilledWbsItems = [];
        this.dropdownVisible = true;

        let topTypeId = this.attribute.wbsTypeHierarchy[0].id;
        this.attribute.wbsItemsList = this.allWbsDtos
            .filter( w => w.workBreakDownTypeId == topTypeId)
            .sort(this.compareWbs);
        
        this.filterText = "";
        this.breadcrumbs = [];
    }

    clickWbs(index: number) {
        let filterTextInput = document.getElementById(this.attribute.wbsType.name + "FilterText");
        if (filterTextInput)
            filterTextInput.focus();

        if (index == 0) {
            //unassign this attribute from the selected takeoff item
            if (this._selectedTakeOffItem) {
                if (this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
                    delete this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code];
                    //console.log("unassign wbs", this.attribute.wbsTypeHierarchy.last().code);
                }
                // if (this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
                //     this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] = undefined;
                //     //console.log("unassign wbs?", this.attribute.wbsTypeHierarchy.last().code);
                // }
            }

            this.reset();

            return;
        }

        //now make index 0 based
        --index;

        //if we are already at the bottom level, reassign
        if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems[this.attribute.drilledWbsItems.length - 1] = wbs;

            this.filterText = wbs.code + " " + wbs.name;

            // stopped displaying the bottom level breadcrumb
            // let breadcrumb = this.breadcrumbs.last();
            // breadcrumb.wbsItem = wbs;
            // breadcrumb.text = "";
            // if (this.breadcrumbs.length)
            //     breadcrumb.text += " > ";
            // breadcrumb.text += wbs.code + " " + wbs.name;

            //assign this different wbs to the selected takeoff item
            if (this._selectedTakeOffItem) {
                this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] = wbs.id;
                //console.log("reassign wbs", this.attribute.wbsTypeHierarchy.last().code, wbs.code + " " + wbs.name);
            }

            //collapse again
            this.dropdownVisible = false;

            return;
        }

        if (index < this.attribute.wbsItemsList.length) {
            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems.push(wbs);

            //if this is the bottom level
            if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
                this.dropdownVisible = false;
                this.filterText = wbs.code + " " + wbs.name;

                // don't display the bottom level breadcrumb
                // let breadcrumb = new Breadcrumb();
                // breadcrumb.wbsItem = wbs;
                // breadcrumb.text = "";
                // if (this.breadcrumbs.length)
                //     breadcrumb.text += " > ";
                // breadcrumb.text += wbs.code + " " + wbs.name;
                // this.breadcrumbs.push(breadcrumb);

                //assign this wbs to the takeoff item
                if (this._selectedTakeOffItem) {
                    this._selectedTakeOffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] = wbs.id;
                    console.log("assign wbs", this.attribute.wbsTypeHierarchy.last().code, wbs.code + " " + wbs.name, this._selectedTakeOffItem.workBreakDownIds);
                }
            }
            else {
                //drill down a level
                this.filterText = "";

                let breadcrumb = new Breadcrumb();
                breadcrumb.wbsItem = wbs;
                breadcrumb.text = "";
                if (this.breadcrumbs.length)
                    breadcrumb.text += " > ";
                breadcrumb.text += wbs.code + " " + wbs.name;
                this.breadcrumbs.push(breadcrumb);
    
                this.attribute.wbsItemsList = this.allWbsDtos
                    .filter( w => w.parentWorkBreakDownId == wbs.id)
                    .sort(this.compareWbs);
            }
        }
    }

    wbsHasCompletePath(wbs: WbsDto): boolean {
        return this.findFirstCompletePath(wbs) != undefined;
    }

    findFirstCompletePath(wbsStart: WbsDto): WbsDto[] {
        let results: WbsDto[] = [];

        if (this.findFirstLower(wbsStart, results)) {
            results.reverse();
            return results;
        }

        return undefined;
    }

    compareWbs(wbs1: WbsDto, wbs2: WbsDto) {
        if (wbs1.code > wbs2.code)
            return 1;
        if (wbs1.code < wbs2.code)
            return -1;
        if (wbs1.name > wbs2.name)
            return 1;
        if (wbs1.name < wbs2.name)
            return -1;
        return 0;
    }

    private findFirstLower(wbs: WbsDto, results: WbsDto[]): boolean {
        let wbsType = this.attribute.wbsTypeHierarchy.find( wt => wt.id == wbs.workBreakDownTypeId);
        let index = this.attribute.wbsTypeHierarchy.indexOf(wbsType);

        // is this the bottom?
        if (index == this.attribute.wbsTypeHierarchy.length - 1) {
            results.push(wbs);
            return true;
        }

        // find children
        wbsType = this.attribute.wbsTypeHierarchy[index + 1];
        let wbses = this.allWbsDtos.filter( w => w.workBreakDownTypeId == wbsType.id && w.parentWorkBreakDownId == wbs.id).sort(this.compareWbs);
        if (wbses.length == 0)
            return false;

        for (let ix = 0; ix < wbses.length; ++ix) {
            let found = this.findFirstLower(wbses[ix], results);
            if (found) {
                results.push(wbs);
                return true;
            }
        }

        return false;
    }
}

export class Breadcrumb {
    text: string;
    wbsItem: WbsDto;
}