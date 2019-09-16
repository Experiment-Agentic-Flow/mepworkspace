// Copyright (c) Trimble Inc. All rights reserved.
import { Component, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { ErrorHandlerService } from '../error-service/error-handler.service';

@Component({
  selector: 'app-message-alert',
  templateUrl: './message-alert.component.html',
  styleUrls: ['./message-alert.component.scss']
})
export class MessageAlertComponent implements OnDestroy {
  errorName: any;
  errorType: string;
  subError: Subscription;
  subWarning: Subscription;
  toRedirectUrl: string;
  warningName: any;
  warningType: string;
  emptyString = null;
  keyError: any;
  keyWarning: any;

  constructor(
    public translate: TranslateService,
    private service: ErrorHandlerService
  ) {
    this.toRedirectUrl = window.location.href;
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    const browserLang = translate.getBrowserLang();
    translate.use(
      browserLang.match(/en/) ? browserLang : translate.getDefaultLang()
    );
    this.subWarning = this.service.currentKeyWarning.subscribe(warning => {
      this.keyWarning = warning;
      this.warningName = warning ? warning.name : this.emptyString;
      this.warningType = warning ? warning.type : this.emptyString;
    });
    this.subError = this.service.currentKeyError.subscribe(error => {
      this.keyError = error;
      this.errorName = error ? error.name : this.emptyString;
      this.errorType = error ? error.type : this.emptyString;
    });
  }

  closeWarning() {
    this.keyWarning = null;
  }

  closeWebAdressNotFoundWarning() {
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
  }
}
