/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import {
  Component,
  OnInit,
  Input,
  SimpleChanges,
  OnChanges
} from '@angular/core';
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
  @Input() parsedSerializedValue: string;
  @Input() boundObjectName: string;
  @Input() boundMethodNamePrimaryButton = '';
  @Input() boundMethodNameSecondaryButton = '';


  constructor() { }
  ngOnInit() {
    if (UserConfig.trimbleId) {
      this.primaryButtonTextName = "Edit";
    }
    else {
      if (UserConfig.category === "Flowpath") {
        this.primaryButtonTextName = "Draw"
      }
      else {
        this.primaryButtonTextName = "Place"
      }
    }
  }

  primaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](
      this.parsedSerializedValue
    );
  }

  secondaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
  }
}
