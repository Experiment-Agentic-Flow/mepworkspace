/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'hcworkspace-app-ok-cancel-buttons',
  templateUrl: './ok-cancel-buttons.component.html',
  styleUrls: ['./ok-cancel-buttons.component.scss']
})
export class OkCancelButtonsComponent implements OnInit {
  @Input() primaryButtonTextName: string;
  @Input() secondaryButtonTextName: string;
  @Input() primaryButtonEnableState = true;
  @Input() secondaryButtonEnableState = true;
  @Input() parsedValue: string;
  @Input() boundObjectName: string;
  @Input() boundMethodNamePrimaryButton = '';
  @Input() boundMethodNameSecondaryButton = '';
  @Output() primaryMethod = new EventEmitter<any>();
  @Output() secondaryMethod = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {}

  /**
   * Primarys bound method
   */
  primaryBoundMethod() {
    this.primaryMethod.emit();
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](this.parsedValue);
  }

  /**
   * Secondarys bound method
   */
  secondaryBoundMethod() {
    this.secondaryMethod.emit();
    window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
  }
}
