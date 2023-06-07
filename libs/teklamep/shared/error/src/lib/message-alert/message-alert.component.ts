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
  subscriptionList: Subscription[] = [];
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

    let subWarning = this.service.CurrentKeyWarning.subscribe(warning => {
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

    let subError = this.service.CurrentKeyError.subscribe(error => {
      this.keyError = error;
      this.errorName = error ? error.name : this.emptyString;
      this.errorType = error ? error.type : this.emptyString;
    });

    let subReset = this.service.ResetErrorsAndWarnings.subscribe(() => {
        this.resetError();
        this.resetWarnings();
    });

    this.subscriptionList.push(subWarning);
    this.subscriptionList.push(subError);
    this.subscriptionList.push(subReset);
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
  * Closes errors 
  */
  resetError() {
    this.keyError = null;
  }

  /**
* Closes  warnings
*/
  resetWarnings() {
    this.keyWarning = {};
  }

  /**
   * on destroy
   */
  ngOnDestroy() {
   this.subscriptionList.forEach(sub => sub.unsubscribe());
  }
}
