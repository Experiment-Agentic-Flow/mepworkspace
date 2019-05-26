import { Component, ElementRef, ViewChild, Renderer2, Input } from "@angular/core";

@Component({
    selector: "side-panel",
    templateUrl: "./side-panel.component.html",
    styleUrls: ["./side-panel.component.css"]
})
export class SidePanelComponent {

    @ViewChild("panel") _panel: ElementRef;

    constructor(private readonly _renderer: Renderer2) { }

    /**
     * The width of the panel.  Defaults to 360px;
     */
    @Input() width: number = 360;

    /**
     * Aligns the panel to the right side of the container when TRUE.
     * When FALSE, the panel defaults to the left side of the container.
     */
    @Input() alignRight: boolean;

    /**
     * Whether or not the panel is visible.
     */
    isVisible: boolean = false;     

    /**
     * Makes the panel visible.
     */
    show(): void {
        //console.log("show");
        this.isVisible = true;
    }

    /**
     * Makes the panel not visible (hidden).
     */
    hide(): void {
        //console.log("hide");
        this.isVisible = false;
    }
}
