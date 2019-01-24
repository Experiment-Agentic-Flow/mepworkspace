import { Component, Input } from "@angular/core";

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-popup', template: '' })
export class DxPopupTestDoubleComponent {
    @Input() width;
    @Input() height;
    @Input() showTitle;
    @Input() visible;
    @Input() dragEnabled;
    @Input() closeOnOutsideClick;
}