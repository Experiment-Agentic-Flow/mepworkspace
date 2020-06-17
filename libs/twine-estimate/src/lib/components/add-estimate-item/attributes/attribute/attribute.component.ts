import { Component, OnInit, Input } from '@angular/core';
import { Attribute } from '../models/attribute';
import { EstimateItem } from '@hcworkspace/twine-estimate';
import { WbsDto } from '@hcworkspace/twine-persist';

@Component({
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit {
    expanded: boolean = false;

    @Input() attribute: Attribute;
    @Input() wbses: WbsDto[];
  
    constructor() { }
  
    ngOnInit() {
    }

    onChangeTextEdit(event: KeyboardEvent) {
        let input = event.target as HTMLInputElement;
        let searchtext = input.value.toLowerCase();
        let indexOfType = Math.min(this.attribute.drilledWbsItems.length, this.attribute.wbsTypeHierarchy.length - 1);
        let wbsType = this.attribute.wbsTypeHierarchy[indexOfType];
        let indexOfParent = this.attribute.drilledWbsItems.length ? this.attribute.drilledWbsItems.length - 1 : -1;
        if (indexOfParent == this.attribute.wbsTypeHierarchy.length - 1)
            indexOfParent = this.attribute.wbsTypeHierarchy.length - 2;
        let parentWbs = indexOfParent >= 0 ? this.attribute.drilledWbsItems[indexOfParent] : null;

        console.log("indexOfType, drilled", indexOfType, this.attribute.drilledWbsItems)

        this.attribute.wbsItemsList = this.wbses
            .filter( 
                w => w.workBreakDownTypeId == wbsType.id &&
                (!parentWbs || w.parentWorkBreakDownId == parentWbs.id) &&
                (!searchtext || w.code.toLowerCase().startsWith(searchtext) || w.name.toLowerCase().includes(searchtext)))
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
            console.log("unassign wbs");
            this.attribute.drilledWbsItems = [];
            let topTypeId = this.attribute.wbsTypeHierarchy[0].id;
            this.attribute.wbsItemsList = this.wbses.filter( w => w.workBreakDownTypeId == topTypeId)
                .sort((a,b) => {
                    if (a.code > b.code) return 1;
                    else if (a.code < b.code) return -1;
                    else if (a.name > b.name) return 1;
                    else if (a.name < b.name) return -1;
                    return 0;
                });
            
            return;
        }

        //check if we are already at the bottom level
        if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length)
            return;

        if (index < this.attribute.wbsItemsList.length) {
            // TODO: 
            // If no selected takeoff item, don't do anything.
            // If click bottom level, assign it to the selected takeoff item.
            // Else, drill down a level.

            let wbs = this.attribute.wbsItemsList[index]; //the one they clicked
            this.attribute.drilledWbsItems.push(wbs);

            if (this.attribute.drilledWbsItems.length == this.attribute.wbsTypeHierarchy.length) {
                //TODO: assign to takeoff item
                console.log("assign wbs", wbs);
            }
            else {
                //drill down a level
                console.log("drill wbs", wbs);
                this.attribute.wbsItemsList = this.wbses.filter( w => w.parentWorkBreakDownId == wbs.id)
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