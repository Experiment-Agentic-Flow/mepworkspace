import { Component, Input, ViewEncapsulation } from "@angular/core"

/**
 * Light weight chip with only a label.
 */
@Component({
    selector: "chip-lite",
    templateUrl: "./ChipLiteComponent.html",
    styleUrls: [
        "./ChipLite.css"
    ],
    encapsulation: ViewEncapsulation.None
})
export class ChipLiteComponent {

    @Input() label: string;
}
