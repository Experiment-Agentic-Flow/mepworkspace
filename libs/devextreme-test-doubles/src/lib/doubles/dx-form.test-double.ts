/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({ selector: 'dx-form', template: '<ng-content></ng-content>' })
export class DxFormTestDoubleComponent {
  @Input() formData;
  @Input() showColonAfterLabel;
  @Input() showValidationSummary;
  @Input() colCount;
  instance = {
    resetValues: () => {}
  };
}

@Component({ selector: 'dxo-label', template: '' })
export class DxoLabelTestDoubleComponent {
  @Input() visible;
  @Input() text;
}

@Component({ selector: 'dxi-item', template: '<ng-content></ng-content>' })
export class DxiItemTestDoubleComponent {
  @Input() visible;
  @Input() label;
  @Input() editorOptions;
  @Input() buttonOptions;
  @Input() colSpan;
  @Input() disabled;
  @Input() template;
  @Input() caption;
  @Input() dataField;
}
