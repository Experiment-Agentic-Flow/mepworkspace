/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter,  Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-manage-mode',
  templateUrl: './manage-mode.component.html',
  styleUrls: ['./manage-mode.component.scss'],
})
export class ManageModeComponent  {
 
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();
  @Input() isManageMode: boolean = false;
  addFittingMode = true;

  onDoneClick() {
    this.notifyDoneClick.emit();
  }

}
