import { Component, Input, OnInit, ViewChild, AfterViewInit, SimpleChange, SimpleChanges, ElementRef } from "@angular/core";

@Component({
    selector: "expando-row",
    templateUrl: "./expando-row.component.html",
    styleUrls: ["./expando-row.component.css"]
})
export class ExpandoRowComponent implements OnInit, AfterViewInit {
    
    @ViewChild("container", { static: true }) _container: ElementRef;
    
    @Input() id: string;
    /* The height of a single row.  Unit must be specified. */
    @Input() rowHeight: string;

    private _calculatedRowHeight: number;

    isExpanded: boolean = false;

    ngOnInit() {
        this.checkRowHeightSpecified(this.rowHeight);
    }

    ngAfterViewInit() {
        // Get calculated row height for use later.
        // The "rowHeight" value could be in relative units which we can't compare against.
        this._calculatedRowHeight = this._container.nativeElement.clientHeight;
    }

    checkRowHeightSpecified(input: string) {
        if (input === undefined) {
            throw new Error("Attribute 'rowHeight' is required");
        }
    }

    shouldHideExpandCollapse() {
        
        if(this.isExpanded){
            return this._calculatedRowHeight == this._container.nativeElement.clientHeight;
        }
        
        return this._container.nativeElement.clientHeight >= this._container.nativeElement.scrollHeight;
    }
}
