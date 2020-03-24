/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Component, OnInit, Input } from '@angular/core';
import { AptrinsicService } from '@contentselectorworkspacenew/ps/gainsight';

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
  @Input() parsedValue: string;
  @Input() boundObjectName: string;
  @Input() boundMethodNamePrimaryButton = '';
  @Input() boundMethodNameSecondaryButton = '';
  @Input() primaryMethod: () => {};
  @Input() secondaryMethod: () => {};

  constructor(
    private readonly aptrinsicService: AptrinsicService
  ) {}

  ngOnInit() {}

  /**
   * Primarys bound method
   */
  primaryBoundMethod() {
    this.primaryMethod();
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](
      this.parsedValue
    );
  }

  /**
   * Secondarys bound method
   */
  secondaryBoundMethod() {
    this.secondaryMethod();
    window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
  }
}
