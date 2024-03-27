/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';

@Component({
  selector: 'system-manager-row-template',
  templateUrl: './system-manager-row-template.component.html',
  styleUrls: ['./system-manager-row-template.component.scss'],
})
export class SystemManagerRowTemplateComponent {
  @Input() rowVm: SystemManagerRowVm;
  @Input() isChecked: boolean;
  @Input() exportClicked: boolean;
  @Output() checkedChange = new EventEmitter<any>();

  // This is used only to emit the label of the row where the checkbox was checked
  public onCheckedChange(event: any) {
    // This is to check that the checkbox was checked, not unchecked
    if (event.detail) {
      this.checkedChange.emit(this.rowVm.label);
    }
  }
}
