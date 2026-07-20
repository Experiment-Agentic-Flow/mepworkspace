/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Directive, Input } from '@angular/core';

@Directive({
  selector: '[dxTemplate]',
  standalone: false,
})
export class DxTemplateTestDoubleDirective {
  @Input() dxTemplateOf: any;
}
