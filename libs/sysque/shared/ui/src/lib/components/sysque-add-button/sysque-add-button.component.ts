/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-add-button',
  templateUrl: './sysque-add-button.component.html',
  styleUrls: ['./sysque-add-button.component.scss'],
})
export class SysqueAddButtonComponent {
  @Input() buttonName: string;
  @Output() addButtonClick = new EventEmitter();

  constructor() {}

  public onAddClick(): void {
    this.addButtonClick.emit();
  }
}
