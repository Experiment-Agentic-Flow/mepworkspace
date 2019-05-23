import { Component, ElementRef, ViewChild, Renderer2 } from "@angular/core";

@Component({
    selector: "side-panel",
    templateUrl: "./side-panel.component.html",
    styleUrls: ["./side-panel.component.css"]
})
export class SidePanelComponent {

    @ViewChild("panel") _panel: ElementRef;

    constructor(private readonly _renderer: Renderer2) { }

    isVisible: boolean = false; 

    show(): void {
        //console.log("show");
        this.isVisible = true;
    }

    hide(): void {
        //console.log("hide");
        this.isVisible = false;
    }
}
