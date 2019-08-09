/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { ErrorHandlerService } from '../error-service/error-handler.service';

@Component({
  selector: 'app-message-alert',
  templateUrl: './message-alert.component.html',
  styleUrls: ['./message-alert.component.scss']
})
export class MessageAlertComponent implements OnInit, OnDestroy {
  key: string;
  sub: Subscription;

  constructor(
    public translate: TranslateService,
    private service: ErrorHandlerService
  ) {
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    const browserLang = translate.getBrowserLang();
    translate.use(
      browserLang.match(/en/) ? browserLang : translate.getDefaultLang()
    );
    this.sub = this.service.currentKey.subscribe(newKey => (this.key = newKey));
  }

  ngOnInit() { }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
