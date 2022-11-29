/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'hcworkspace-ok-cancel-buttons',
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

    if (window[this.boundObjectName] !== undefined) {
      window[this.boundObjectName][this.boundMethodNamePrimaryButton](this.parsedValue);
    } else if (window.chrome?.webview?.hostObjects?.sync[this.boundObjectName] != undefined) {
      window.chrome.webview.hostObjects.sync[this.boundObjectName][this.boundMethodNamePrimaryButton](this.parsedValue);
    } else {
      // iframe case
      //https://theunlikelydeveloper.com/jest-mock-window-test-iframes/
      window.parent.postMessage(
        {
          message: this.parsedValue,
        },
        '*'
      );
    }
  }

  /**
   * Secondarys bound method
   */
  secondaryBoundMethod() {
    this.secondaryMethod.emit();
    if (window[this.boundObjectName] !== undefined) {
      window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
    } else if (window.chrome?.webview?.hostObjects?.sync[this.boundObjectName] != undefined) {
      window.chrome.webview.hostObjects.sync[this.boundObjectName][this.boundMethodNameSecondaryButton]();
    } else {
      window.parent.postMessage('Close', '*');
    }
  }
}
