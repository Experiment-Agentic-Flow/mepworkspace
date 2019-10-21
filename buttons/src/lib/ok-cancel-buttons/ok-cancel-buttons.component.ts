/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Component, OnInit, Input } from '@angular/core';

import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

@Component({
  selector: 'app-ok-cancel-buttons',
  templateUrl: './ok-cancel-buttons.component.html',
  styleUrls: ['./ok-cancel-buttons.component.scss']
})
export class OkCancelButtonsComponent implements OnInit {
  @Input() primaryButtonTextName: string;
  @Input() secondaryButtonTextName: string;
  @Input() primaryButtonEnableState = true;
  @Input() secondaryButtonEnableState = true;
  @Input() parsedValue: {
    trimble_id: string;
    system_type: string;
    error_code: string;
  };
  @Input() boundObjectName: string;
  @Input() boundMethodNamePrimaryButton = '';
  @Input() boundMethodNameSecondaryButton = '';

  constructor() {}

  ngOnInit() {
    if (UserConfig.trimbleId) {
      this.primaryButtonTextName = 'edit';
    } else {
      if (UserConfig.category === UserConfig.pipesCategory) {
        this.primaryButtonTextName = 'draw';
      } else {
        this.primaryButtonTextName = 'place';
      }
    }
  }

  /**
   * Primarys bound method
   */
  primaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](
      JSON.stringify(this.parsedValue)
    );
  }

  /**
   * Secondarys bound method
   */
  secondaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
  }
}
