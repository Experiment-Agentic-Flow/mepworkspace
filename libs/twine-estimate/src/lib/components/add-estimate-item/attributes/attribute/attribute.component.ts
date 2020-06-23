import { Component, OnInit, Input } from '@angular/core';
import { Attribute } from '../models/attribute';
import { WbsDto, WbsTypeDto } from '@hcworkspace/twine-persist';

@Component({
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit {
    expanded: boolean = false;

    @Input() attribute: Attribute;
    @Input() allWbsDtos: WbsDto[];

    filterText: string = "";
    breadcrumbs: Breadcrumb[] = [];
  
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

    onKeyUpTextEdit() {
        this.doFilterList(this.filterText);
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

    clickWbs(index: number) {
        if (index == -1) {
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