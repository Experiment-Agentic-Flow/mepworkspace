import { Component, Input, Directive } from "@angular/core";
import { NG_VALUE_ACCESSOR, DefaultValueAccessor } from "@angular/forms";

@Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-text-box',
    template: '',
    providers: [{ provide: NG_VALUE_ACCESSOR, useClass: DefaultValueAccessor, multi: true }]
})
export class DxTextBoxTestDoubleComponent {
    @Input() visible;
    @Input() readOnly;
    @Input() disabled;
    @Input() value;
    @Input() showClearButton;
}
