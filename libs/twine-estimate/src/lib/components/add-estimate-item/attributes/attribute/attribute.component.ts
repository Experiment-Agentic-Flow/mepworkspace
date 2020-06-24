import { Component, OnInit, Input } from '@angular/core';
import { Attribute } from '../models/attribute';
import { WbsDto } from '@hcworkspace/twine-persist';

@Component({
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit {

    @Input() attribute: Attribute;
    @Input() allWbsDtos: WbsDto[];

    filterText: string = "";
    breadcrumbs: Breadcrumb[] = [];
    expanded: boolean = false;
  
    constructor() { }
  
    ngOnInit() {
    }
  
    get title(): string {
        let title = this.attribute.wbsType.name;

        //display the assigned wbs
        if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
            title += ": > " + this.attribute.drilledWbsItems.last().code + " " + this.attribute.drilledWbsItems.last().name;
        }

        return title;
    }

    keyUpAttribute(event: KeyboardEvent) {
        if (event.code == "Enter" || event.code == "Space") {
            this.expanded = !this.expanded;
            if (this.expanded) {
                window.setTimeout(()=>{
                    let filterTextInput = document.getElementById(this.attribute.wbsType.name + "FilterText");
                    if (filterTextInput)
                        filterTextInput.focus();
                }, 5);
            }
        }
    }

    onKeyUpTextEdit(event: KeyboardEvent) {
        if (event && event.code == "ArrowDown") {
            this.keyDownWbsList(event, -1);
        }
        else if (event && event.code == "ArrowUp") {
            window.setTimeout(()=>{
                let title = document.getElementById(this.attribute.wbsType.name + "Title");
                if (title)
                    title.focus();
            }, 5);
        }
        else {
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
                    (w.code + " " + w.name).startsWith(searchText)))
            .sort((a,b) => {
                if (a.code > b.code) return 1;
                else if (a.code < b.code) return -1;
                else if (a.name > b.name) return 1;
                else if (a.name < b.name) return -1;
                return 0;
            });
    }

    keyDownBreadCrumb(event: KeyboardEvent, index: number) {
        if (event.code == "Enter" || event.code == "Space") {
            this.clickBreadcrumb(index);
        }
    }

    clickBreadcrumb(index: number) {
        if (index < this.breadcrumbs.length) {
            //TODO: should we unassign this wbs here if it is currently assigned?
            //if not, should we continue to display the assigned wbs in the title?

            if (index == 0) {
                let topTypeId = this.attribute.wbsTypeHierarchy[0].id;
                this.attribute.wbsItemsList = this.allWbsDtos
                    .filter( w => w.workBreakDownTypeId == topTypeId)
                    .sort((a,b) => {
                        if (a.code > b.code) return 1;
                        else if (a.code < b.code) return -1;
                        else if (a.name > b.name) return 1;
                        else if (a.name < b.name) return -1;
                        return 0;
                    });
                
                this.filterText = "";
                this.breadcrumbs = [];
                this.attribute.drilledWbsItems = [];
            }
            else if (index < this.attribute.wbsTypeHierarchy.length) {
                let wbs = this.breadcrumbs[index - 1].wbsItem;
                this.attribute.wbsItemsList = this.allWbsDtos
                    .filter( w => w.parentWorkBreakDownId == wbs.id)
                    .sort((a,b) => {
                        if (a.code > b.code) return 1;
                        else if (a.code < b.code) return -1;
                        else if (a.name > b.name) return 1;
                        else if (a.name < b.name) return -1;
                        return 0;
                    });
                
                this.filterText = "";
                this.breadcrumbs.splice(index);
                this.attribute.drilledWbsItems.splice(index);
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
            let items = list.children;

            if (index < items.length - 1) {
                let next = items[index + 1] as HTMLElement;
                if (next) {
                    next.focus();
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
                let items = list.children;
                let prev = items[index - 1] as HTMLElement;
                if (prev) {
                    prev.focus();
                }
            }
        }
    }

    clickWbs(index: number) {
        let filterTextInput = document.getElementById(this.attribute.wbsType.name + "FilterText");
        if (filterTextInput)
            filterTextInput.focus();

        if (index == 0) {
            //TODO: unassign from takeoff item

            //reset
            this.attribute.drilledWbsItems = [];
            let topTypeId = this.attribute.wbsTypeHierarchy[0].id;
            this.attribute.wbsItemsList = this.allWbsDtos
                .filter( w => w.workBreakDownTypeId == topTypeId)
                .sort((a,b) => {
                    if (a.code > b.code) return 1;
                    else if (a.code < b.code) return -1;
                    else if (a.name > b.name) return 1;
                    else if (a.name < b.name) return -1;
                    return 0;
                });
            
            this.filterText = "";
            this.breadcrumbs = [];
            
            return;
        }

        //now make index 0 based
        --index;

        //if we are already at the bottom level, assign
        if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems[this.attribute.drilledWbsItems.length - 1] = wbs;

            this.filterText = wbs.code + " " + wbs.name;

            let breadcrumb = this.breadcrumbs.last();
            breadcrumb.wbsItem = wbs;
            breadcrumb.text = "";
            if (this.breadcrumbs.length)
                breadcrumb.text += " > ";
            breadcrumb.text += wbs.code + " " + wbs.name;

            //TODO: assign this different wbs to the selected takeoff item
            return;
        }

        if (index < this.attribute.wbsItemsList.length) {
            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems.push(wbs);

            if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
                this.filterText = wbs.code + " " + wbs.name;

                let breadcrumb = new Breadcrumb();
                breadcrumb.wbsItem = wbs;
                breadcrumb.text = "";
                if (this.breadcrumbs.length)
                    breadcrumb.text += " > ";
                breadcrumb.text += wbs.code + " " + wbs.name;
                this.breadcrumbs.push(breadcrumb);

                //TODO: assign this wbs to the takeoff item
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
                    .sort((a,b) => {
                        if (a.code > b.code) return 1;
                        else if (a.code < b.code) return -1;
                        else if (a.name > b.name) return 1;
                        else if (a.name < b.name) return -1;
                        return 0;
                    });
            }
        }
    }
}

export class Breadcrumb {
    text: string;
    wbsItem: WbsDto;
}