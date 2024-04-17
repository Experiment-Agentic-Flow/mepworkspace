/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy} from '@angular/core';

@Component({
  selector: 'sysque-popup-frame',
  templateUrl: './sysque-popup-frame.component.html',
  styleUrls: ['./sysque-popup-frame.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SysQuePopupComponent {
  @Input() componentTitle: string;
}
