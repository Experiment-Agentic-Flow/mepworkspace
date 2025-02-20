import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FilterCondition } from "./filter-conditions"

@Component({
  // tslint:disable-next-line: component-selector
    selector: "filter-condition",
    templateUrl: "./filter-condition-component.html",
    styleUrls: [
        "./filter-condition-component.css"
    ],
  standalone: false
})
export class FilterConditionComponent{
    @Input() id: string;
    
    get condition(){return this._condition;}
    @Input() set condition(value: FilterCondition){
        this._condition = value;
    }
    private _condition: FilterCondition;

    @Output() inputChanged = new EventEmitter<number>();
}