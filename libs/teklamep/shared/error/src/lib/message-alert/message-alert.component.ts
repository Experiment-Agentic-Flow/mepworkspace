/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ErrorHandlerService } from '../error-service/error-handler.service';

@Component({
  selector: 'hcworkspace-message-alert',
  templateUrl: './message-alert.component.html',
  styleUrls: ['./message-alert.component.scss']
})
export class MessageAlertComponent implements OnInit, OnDestroy {
  errorName: string;
  errorType: string;
  subError: Subscription;
  subWarning: Subscription;
  subReset: Subscription;
  toRedirectUrl: string;
  warningName: string;
  warningType: string;
  emptyString = null;
  keyError: any;
  keyWarning: { [key: string]: any } = {};

  constructor(private readonly service: ErrorHandlerService) { }

  /**
   * on init
   */
  ngOnInit() {
    this.toRedirectUrl = window.location.href;

    this.subWarning = this.service.CurrentKeyWarning.subscribe(warning => {
      if (!warning || !warning.warning) {
        return;
      }

      if (this.keyWarning && this.keyWarning[warning.warning.name]) {
        // if warning is already shown, we need to close it, if it's desired
        if (warning.close) {
          this.closeWarning(warning.warning.name);
        }
      } else {
        // we need to show the warning, but we can't show a warning that we tried to close
        if (!warning.close) {
          this.keyWarning[warning.warning.name] = warning.warning;
        }
      }
    });
    this.subError = this.service.CurrentKeyError.subscribe(error => {
      this.keyError = error;
      this.errorName = error ? error.name : this.emptyString;
      this.errorType = error ? error.type : this.emptyString;
    });

    this.subReset = this.service.ResetErrorsAndWarnings.subscribe(shouldClose => {
      if (shouldClose) {
        this.reset();
      }
    });
  }

  /**
   * Closes warning
   * @param key: string
   */
  closeWarning(key: string) {
    // closes the warning by removing the object key, closed warning is then removed from DOM
    delete this.keyWarning[key];
  }

  /**
  * Closes error
  */
  reset() {
    this.keyError = null;
  }

  /**
   * on destroy
   */
  ngOnDestroy() {
    if (this.subError) {
      this.subError.unsubscribe();
    }
    if (this.subWarning) {
      this.subWarning.unsubscribe();
    }
    if (this.subReset) {
      this.subReset.unsubscribe();
    }
  }
}
