import { Component, Input } from "@angular/core";

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-button', template: '' })
export class DxButtonTestDoubleComponent {
    @Input() useSubmitBehavior;
    @Input() text;
    @Input() disabled;
}