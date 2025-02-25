import { Component, Input } from "@angular/core"

@Component({
  // tslint:disable-next-line: component-selector
    selector: "input-label",
    templateUrl: "./input-label.component.html",
    styleUrls: [
        "./input-label.component.css"
    ],
  standalone: false
})
export class InputLabelComponent {
    @Input() inputId: string;
    @Input() hasValue = false;
    @Input() label: string;
    @Input() isCssMedium = false;
    @Input() alwaysShowLabel = false;
    @Input() asterisk = false;

    get showMagicLabel(): boolean {
        return this.alwaysShowLabel || this.hasValue;
    }
}
