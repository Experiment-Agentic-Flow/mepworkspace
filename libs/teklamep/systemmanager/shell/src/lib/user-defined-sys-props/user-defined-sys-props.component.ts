/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { ListProperty } from '@hcworkspace/teklamep/systemmanager/util';

@Component({
  selector: 'hcworkspace-user-defined-sys-props',
  templateUrl: './user-defined-sys-props.component.html',
  styleUrls: ['./user-defined-sys-props.component.scss']
})
export class UserDefinedSysPropsComponent implements OnInit {
  @Input() buttonsDisabled = true;
  @Input() titleText: string;
  @Input() inputFieldsDisabled = false;
  @Input() buttonsRemoved = true;
  @Input() systemName = '';
  @Input() systemCode = '';
  @Output() saveChanges: EventEmitter<ListProperty> = new EventEmitter();
  @Output() cancelChanges: EventEmitter<any> = new EventEmitter();

  constructor() {}

  ngOnInit() {}

  userDefinedSystemNameCode() {
    this.saveChanges.emit({ name: this.systemName, code: this.systemCode });
  }

  cancel() {
    this.cancelChanges.emit();
  }

  inputChanged(event: any) {
    this.buttonsDisabled = false;
  }
}
