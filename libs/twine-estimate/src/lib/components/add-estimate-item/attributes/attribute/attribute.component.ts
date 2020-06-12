import { Component, OnInit, Input } from '@angular/core';
import { Attribute } from '../models/attribute';

@Component({
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit {
    expanded: boolean = false;

    @Input() attribute: Attribute;
  
    constructor() { }
  
    ngOnInit() {
    }

    onClickWbs(index: number) {
        if (this.attribute && this.attribute.drillWbsItems && this.attribute.drillWbsItems.length) {
            //TODO: drill to this.attribute.drillWbsItems[index]
        }
    }
}