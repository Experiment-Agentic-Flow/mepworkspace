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
  @Output() buttonsDisabledChange = new EventEmitter<boolean>();
  @Input() titleText: string;
  @Input() buttonsRemoved = true;
  @Input() inputFieldsDisabled = false;
  @Input() systemName = '';
  @Output() systemNameChange = new EventEmitter<string>();
  @Input() systemCode = '';
  @Output() systemCodeChange = new EventEmitter<string>();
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
    this.systemCodeChange.emit(this.systemCode);
    this.systemNameChange.emit(this.systemName);
    this.buttonsDisabledChange.emit(false);
  }
}
