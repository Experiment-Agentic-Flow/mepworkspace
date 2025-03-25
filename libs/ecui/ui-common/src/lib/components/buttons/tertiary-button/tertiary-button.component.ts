import { Component } from "@angular/core"
import { TextButton } from "../text-button/text-button";

// Secondary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
    selector: "tertiary-button",
    templateUrl: "./tertiary-button.component.html",
    styleUrls: [
        "./../text-button/text-button.css",
        "./tertiary-button.component.css"
    ],
  standalone: false
})
export class TertiaryButtonComponent extends TextButton {
}
