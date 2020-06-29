import { Component, Input, Output, EventEmitter } from "@angular/core";
//import { Key } from '@grapecity/wijmo';
import { Estimate } from "./spreadsheet/data/Estimate";

@Component({
    selector: "estimate-info",
    templateUrl: "./estimate-info.component.html",
    styleUrls: ["./estimate-info.component.css"]
})
export class EstimateInfoComponent {
    @Input() estimate: Estimate;
    @Output() updated = new EventEmitter<string>();
}