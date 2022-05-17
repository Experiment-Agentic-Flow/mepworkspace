import { Component, Input, OnInit, ViewChild, AfterViewInit, SimpleChange, SimpleChanges, ElementRef } from "@angular/core";
import { FormatParse } from "@hcworkspace/ecui/utils-common";

@Component({
    // tslint:disable-next-line: component-selector
    selector: "expando-row",
    templateUrl: "./expando-row.component.html",
    styleUrls: ["./expando-row.component.css"]
})
export class ExpandoRowComponent implements OnInit, AfterViewInit {

    @ViewChild("container", { static: true }) _container: ElementRef;

    @Input() id: string;
    /* The height of a single row.  Unit must be specified. */
    @Input() rowHeight: string;
    @Input() maxHeight = "auto";
    //private _calculatedRowHeight: number;

    @Input() disabled = false;

    get circleColor() {
        if (this.disabled) return "transparent";
        return (this.hovering || this.focusing)? "#E2E2E7" : "transparent";
    }

    hovering = false;
    focusing = false;
    isExpanded = false;

    ngOnInit() {
        this.checkRowHeightSpecified(this.rowHeight);
    }

    ngAfterViewInit() {
        // Get calculated row height for use later.
        // The "rowHeight" value could be in relative units which we can't compare against.
        //this._calculatedRowHeight = this._container.nativeElement.clientHeight;
    }

    checkRowHeightSpecified(input: string) {
        if (input === undefined) {
            throw new Error("Attribute 'rowHeight' is required");
        }
    }

    getMaxScrollHeightOfChildren(children: any, max: number) : number {
        for (let ix = 0; ix < children.length; ix++) {
            const child = children[ix];
            max = Math.max(max, child.scrollHeight);

            if (child.children.length) {
                max = this.getMaxScrollHeightOfChildren(child.children, max);
            }
        };

        return max;
    }

    shouldHideExpandCollapse() {
        const max = this.getMaxScrollHeightOfChildren(this._container.nativeElement.children, 0);

        //if a max height has been specified but the scroll height is less, use auto height so the container will not be bigger than needed
        if (this.maxHeight.endsWith("px")) {
            const h = parseFloat(this.maxHeight.substr(0, this.maxHeight.length - 2));
            if (max <= h)
                this.maxHeight = "auto";
        }

        return max <= 40;
    }

    buttonClicked() {
        if (!this.disabled) {
            this.isExpanded = !this.isExpanded
        }
    }
}
