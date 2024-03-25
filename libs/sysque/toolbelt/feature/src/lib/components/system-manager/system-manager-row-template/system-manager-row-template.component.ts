/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';

@Component({
  selector: 'system-manager-row-template',
  templateUrl: './system-manager-row-template.component.html',
  styleUrls: ['./system-manager-row-template.component.scss'],
})
export class SystemManagerRowTemplateComponent {
  @Input() rowVm: SystemManagerRowVm;

  public switchClick(event: any) {
    console.log('switchClick', event);
  }
}
