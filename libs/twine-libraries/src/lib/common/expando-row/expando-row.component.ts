import { Component, Input, OnInit, OnChanges, ViewChild } from "@angular/core";

@Component({
    selector: "expando-row",
    templateUrl: "./expando-row.component.html",
    styleUrls: ["./expando-row.component.css"]
})
export class ExpandoRowComponent implements OnInit, OnChanges {
    //@ViewChild(HTMLElement) expandoRow: HTMLElement;

    /* The height of a single row.  Unit must be specified. */
    @Input() rowHeight: string;

    isExpanded: boolean = false;

    ngOnInit() {
        this.checkRowHeightSpecified(this.rowHeight);
    }

    ngOnChanges(changes) {
        this.checkRowHeightSpecified(this.rowHeight);
    }

    checkRowHeightSpecified(input: string) {
        if (input === undefined) {
            throw new Error("Attribute 'rowHeight' is required");
        }
    }

    get canExpand(){
        //return this.expandoRow.scrollHeight;// > 36;
        return false;
    }
}
