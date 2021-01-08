import { Directive, Input } from '@angular/core';

@Directive({ selector: '[dxTemplate]' })
export class DxTemplateTestDoubleDirective {
    @Input() dxTemplateOf: any;
}
