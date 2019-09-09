// Copyright (c) Trimble Inc. All rights reserved.
import { Component, OnDestroy, OnInit, AfterViewInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { ErrorHandlerService } from '../error-service/error-handler.service';

@Component({
  selector: 'app-message-alert',
  templateUrl: './message-alert.component.html',
  styleUrls: ['./message-alert.component.scss']
})
export class MessageAlertComponent implements OnDestroy {
  key: string;
  subError: Subscription;
  subWarning: Subscription;
  toRedirectUrl: string;
  keyWarning: string;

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
    });
    this.subError = this.service.currentKeyError.subscribe(
      error => (this.key = error)
    );
  }

  closeWarning() {
    this.keyWarning = null;
  }

  closeWebAdressNotFoundWarning() {
    this.key = null;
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
