import { Component, Input } from "@angular/core";
import { FilterCondition } from "./filter-conditions"

@Component({
    selector: "filter-condition",
    templateUrl: "./filter-condition-component.html",
    styleUrls: [
        "./filter-condition-component.css"
    ]
})
export class FilterConditionComponent{
    get condition(){return this._condition;}
    @Input() set condition(value: FilterCondition){
        this._condition = value;
    }
    private _condition: FilterCondition;
}