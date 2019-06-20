import { Component, Input } from "@angular/core";
import * as fc from "./filter-conditions"

@Component({
    selector: "filter-condition",
    templateUrl: "./filter-condition-component.html",
    styleUrls: [
        "./filter-condition-component.css"
    ]
})
export class FilterConditionComponent{
    get condition(){return this._condition;}
    @Input() set condition(value: fc.FilterCondition){
        this._condition = value;
        // TODO: Update UI (and reset?)
    }
    private _condition: fc.FilterCondition;
}