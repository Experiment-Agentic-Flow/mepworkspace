import { Component, Input } from "@angular/core";

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-form', template: '' })
export class DxFormTestDoubleComponent {
    @Input() formData;
    @Input() showColonAfterLabel;
    @Input() showValidationSummary;

    instance = {
        resetValues: () => {}
    }
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-label', template: '' })
export class DxoLabelTestDoubleComponent {
    @Input() visible;  
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxi-item', template: '' })
export class DxiItemTestDoubleComponent {
    @Input() visible;
    @Input() label;
    @Input() editorOptions;
    @Input() buttonOptions;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxi-validation-rule', template: '' })
export class DxiValidationRuleTestDoubleComponent {
    @Input() validationCallback;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-validator', template: '' })
export class DxValidatorRuleTestDoubleComponent {
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-validation-summary', template: '' })
export class DxValidationSummaryTestDoubleComponent {
}