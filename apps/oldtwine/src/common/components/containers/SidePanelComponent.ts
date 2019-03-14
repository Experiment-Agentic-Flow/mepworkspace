import { Component, ElementRef, ViewChild, Renderer2 } from "@angular/core";

@Component({
    selector: "side-panel",
    templateUrl: "./SidePanelComponent.html",
    styleUrls: ["./SidePanelComponent.css"]
})
export class SidePanelComponent {

    @ViewChild("panel") _panel: ElementRef;

    constructor(private readonly _renderer: Renderer2) { }

    isVisible: boolean = false; 

    show(): void {
        console.log("show");
        this.isVisible = true;
        //this._renderer.addClass(this._panel.nativeElement, "side-panel-show");
    }

    hide(): void {
        console.log("hide");
        this.isVisible = false;
        //this._renderer.removeClass(this._panel.nativeElement, "side-panel-show");
    }
}
