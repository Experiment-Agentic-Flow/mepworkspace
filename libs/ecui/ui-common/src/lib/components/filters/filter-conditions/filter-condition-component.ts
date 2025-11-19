import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FilterCondition } from "./filter-conditions"
import { TranslocoDirective } from "@jsverse/transloco";
import { NgIf } from "@angular/common";
import { FormsModule } from "@angular/forms";

@Component({
    selector: "filter-condition",
    templateUrl: "./filter-condition-component.html",
    styleUrls: [
        "./filter-condition-component.css"
    ],
    imports: [TranslocoDirective, NgIf, FormsModule]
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