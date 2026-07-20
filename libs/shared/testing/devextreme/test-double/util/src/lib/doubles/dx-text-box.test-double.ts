/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, Directive } from '@angular/core';
import { NG_VALUE_ACCESSOR, DefaultValueAccessor } from '@angular/forms';

@Component({
  selector: 'dx-text-box',
  template: '',
  providers: [{ provide: NG_VALUE_ACCESSOR, useClass: DefaultValueAccessor, multi: true }],
  standalone: false,
})
export class DxTextBoxTestDoubleComponent {
  @Input() visible;
  @Input() readOnly;
  @Input() disabled;
  @Input() value;
  @Input() showClearButton;
  @Input() elementAttr;
  @Input() width;
  @Input() placeholder;
  @Input() focusStateEnabled;
  @Input() text;
  @Input() height;
}
