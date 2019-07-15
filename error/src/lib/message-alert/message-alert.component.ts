import { Component, OnInit, NgZone, Input, ErrorHandler, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { ErrorHandlerService } from 'libs/es/element-selector-shell/src/lib/error-handler.service'
import { UNAUTHORIZED } from 'http-status-codes';
import { Subscription } from 'rxjs';

@Component({
  selector: 'contentselectorworkspacenew-message-alert',
  templateUrl: './message-alert.component.html',
  styleUrls: ['./message-alert.component.scss']
})
export class MessageAlertComponent implements OnInit, OnDestroy {

  key: string;
  sub: Subscription;


  constructor(public translate: TranslateService, private serviciu: ErrorHandlerService) {
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    const browserLang = translate.getBrowserLang();
    translate.use(browserLang.match(/en|fr/) ? browserLang : 'en');
    this.sub = this.serviciu.currentKey.subscribe(newKey => this.key = newKey);
  }

  ngOnInit() {
    this.serviciu.handleError(UNAUTHORIZED.valueOf);
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}
