/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
@Component({
  selector: 'sysque-add-fitting-mode',
  templateUrl: './add-fitting-mode.component.html',
  styleUrls: ['./add-fitting-mode.component.scss'],
})
export class AddFittingModeComponent{
  @Input() isManageMode: boolean = false;
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();

  
  onDoneClick() {
    this.notifyDoneClick.emit();
  }
}
