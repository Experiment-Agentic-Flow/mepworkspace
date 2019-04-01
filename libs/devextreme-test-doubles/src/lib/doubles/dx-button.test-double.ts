import { Component, Input } from "@angular/core";

@Component({ selector: 'dx-button', template: '' })
export class DxButtonTestDoubleComponent {
    @Input() useSubmitBehavior;
    @Input() text;
    @Input() disabled;
}