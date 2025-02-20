import { Component, Input, ViewEncapsulation } from "@angular/core"

/**
 * Light weight chip with only a label.
 */
@Component({
  // tslint:disable-next-line: component-selector
    selector: "chip-lite",
    templateUrl: "./chip-lite.component.html",
    styleUrls: [
        "./chip-lite.component.css"
    ],
    encapsulation: ViewEncapsulation.None,
  standalone: false
})
export class ChipLiteComponent {

    @Input() label: string;
}
