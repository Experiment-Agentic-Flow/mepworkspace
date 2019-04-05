import { Component, Input } from "@angular/core";

@Component({ selector: 'dx-form', template: '' })
export class DxFormTestDoubleComponent {
    @Input() formData;
    @Input() showColonAfterLabel;
    @Input() showValidationSummary;

    instance = {
        resetValues: () => {}
    }
}

@Component({ selector: 'dxo-label', template: '' })
export class DxoLabelTestDoubleComponent {
    @Input() visible;  
}

@Component({ selector: 'dxi-item', template: '' })
export class DxiItemTestDoubleComponent {
    @Input() visible;
    @Input() label;
    @Input() editorOptions;
    @Input() buttonOptions;
}

@Component({ selector: 'dx-validator', template: '' })
export class DxValidatorRuleTestDoubleComponent {
}

@Component({ selector: 'dx-validation-summary', template: '' })
export class DxValidationSummaryTestDoubleComponent {
}