import { Component, Input, ViewChild, AfterViewInit } from "@angular/core";

/**
 * A simple text input with optional: label, placeholder, input/change validators.
 * This input will keep focus if there is an error.
 *
 * WORK IN PROGRESS
 */
@Component({
  // tslint:disable-next-line: component-selector
  selector: "simple-text-input",
  templateUrl: "./simple-text-input.component.html",
  styleUrls: ["./simple-text-input.component.css"],
  standalone: false
})
export class SimpleTextInputComponent {
    @Input() id: string;
    @Input() label: string;
    @Input() placeholder: string;
    @Input() changeValidator: (value: string) => string;
    @Input() inputValidator: (value: string) => string;
}
