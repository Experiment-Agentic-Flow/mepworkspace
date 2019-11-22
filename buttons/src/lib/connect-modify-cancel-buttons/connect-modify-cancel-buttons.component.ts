/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-connect-modify-cancel-buttons',
  templateUrl: './connect-modify-cancel-buttons.component.html',
  styleUrls: ['./connect-modify-cancel-buttons.component.scss']
})
export class ConnectModifyCancelButtonsComponent implements OnInit {
  @Input() primaryButtonTextName: string;
  @Input() secondaryButtonTextName: string;
  @Input() ternaryButtonTextName: string;
  @Input() primaryButtonEnableState = true;
  @Input() secondaryButtonEnableState = true;
  @Input() ternaryButtonEnableState = true;
  @Input() parsedValue: string;
  @Input() boundObjectName: string;
  @Input() boundMethodNamePrimaryButton = '';
  @Input() boundMethodNameSecondaryButton = '';
  @Input() boundMethodNameTernaryButton = '';

  constructor() { }

  ngOnInit() {}

  /**
   * Primary bound method
   */
  primaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](
      this.parsedValue
    );
  }

  /**
   * Secondary bound method
   */
  secondaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNameSecondaryButton](
      this.parsedValue
    );
  }

  /**
   * Ternary bound method
   */
  ternaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNameTernaryButton]();
  }
}
