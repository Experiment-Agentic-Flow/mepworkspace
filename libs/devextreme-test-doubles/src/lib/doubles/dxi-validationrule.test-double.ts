import { Component, Input } from "@angular/core";

import { template } from "@angular/core/src/render3";

// tslint:disable-next-line: component-selector
@Component({ selector: 'dxi-validation-rule', template : '' })
export class DxiValidationRuleTestDoubleComponent {
  @Input() type;
  @Input() message;
  @Input() ignoreEmptyValue;
  @Input() reevaluate;
  @Input() validationCallback;
  @Input() max;
  @Input() min;
}