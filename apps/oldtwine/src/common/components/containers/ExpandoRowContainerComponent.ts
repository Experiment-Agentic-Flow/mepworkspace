import { Component, Input, OnInit, OnChanges } from "@angular/core";

@Component({
    selector: "expando-row",
    templateUrl: "./ExpandoRowContainerComponent.html",
    styleUrls: ["./ExpandoRowContainerComponent.css"]
})
export class ExpandoRowContainerComponent implements OnInit, OnChanges {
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
}
