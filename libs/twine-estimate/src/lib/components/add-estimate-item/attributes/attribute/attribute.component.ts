import { Component, OnInit, Input } from '@angular/core';
import { Attribute } from '../models/attribute';
import { WbsDto } from '@hcworkspace/twine-persist';

@Component({
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit {
    expanded: boolean = false;

    @Input() attribute: Attribute;
    @Input() allWbsDtos: WbsDto[];
  
    constructor() { }
  
    ngOnInit() {
    }
  
    get title(): string {
        let title = this.attribute.wbsType.name;

        if (this.attribute.drilledWbsItems.length) {
            title += ": > " + this.attribute.drilledWbsItems.last().code + " " + this.attribute.drilledWbsItems.last().name;
        }

        return title;
    }
  
    get breadcrumb(): string {
        //TODO
        return "TODO: breadcrumb goes here";
    }

    onKeyUpTextEdit(event: KeyboardEvent) {
        let input = event.target as HTMLInputElement;
        let searchText = input ? input.value.toLowerCase() : "1"; //"1" is for test
        this.doFilterList(searchText);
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
                (!searchText || w.code.toLowerCase().startsWith(searchText) || w.name.toLowerCase().includes(searchText)))
            .sort((a,b) => {
                if (a.code > b.code) return 1;
                else if (a.code < b.code) return -1;
                else if (a.name > b.name) return 1;
                else if (a.name < b.name) return -1;
                return 0;
            });
    }

    onClickWbs(index: number) {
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
            
            return;
        }

        //if we are already at the bottom level, assign
        if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems[this.attribute.drilledWbsItems.length - 1] = wbs;
            //TODO: assign this wbs to the selected takeoff item
            return;
        }

        if (index < this.attribute.wbsItemsList.length) {
            // TODO: 
            // If no selected takeoff item, don't do anything.
            // If click bottom level, assign it to the selected takeoff item.
            // Else, drill down a level.

            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems.push(wbs);

            if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
                //TODO: assign wbs to takeoff item
            }
            else {
                //drill down a level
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