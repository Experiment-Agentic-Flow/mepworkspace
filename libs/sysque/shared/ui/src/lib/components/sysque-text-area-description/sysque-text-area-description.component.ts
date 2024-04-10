/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'sysque-text-area-description',
  templateUrl: './sysque-text-area-description.component.html',
  styleUrls: ['./sysque-text-area-description.component.scss'],
})
export class SysqueTextBoxDescriptionComponent {
  @Input() label: string;
  @Input() description: string;
  @Input() width: string;
  @Input() height: string = '52px';

}
