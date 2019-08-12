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
  ngOnInit() { }

  primaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](
      this.parsedSerializedValue
    );
  }

  secondaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
  }
}
