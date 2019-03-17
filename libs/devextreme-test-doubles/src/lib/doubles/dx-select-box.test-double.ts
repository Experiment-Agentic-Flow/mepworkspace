import { Component, Input } from "@angular/core";

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-select-box', template: '' })
export class DxSelectBoxTestDoubleComponent {
    @Input() value;
    @Input() width;
    @Input() grouped;
    @Input() dataSource;
    @Input() items;
    @Input() valueExpr;
    @Input() disabled;
    @Input() searchEnabled;
}