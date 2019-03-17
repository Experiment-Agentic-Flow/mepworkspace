import { Directive, Input } from "@angular/core";

// tslint:disable-next-line:directive-selector
@Directive({ selector: '[dxTemplate]' })
export class DxTemplateTestDoubleDirective {
    @Input() dxTemplateOf: any;
}