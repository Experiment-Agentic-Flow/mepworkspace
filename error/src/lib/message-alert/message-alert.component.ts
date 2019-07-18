import { Component, OnInit, OnDestroy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { ErrorHandlerService } from 'libs/es/element-selector-shell/src/lib/error-handler.service'
import { Subscription } from 'rxjs';
import { UNAUTHORIZED } from 'http-status-codes';

@Component({
  selector: 'contentselectorworkspacenew-message-alert',
  templateUrl: './message-alert.component.html',
  styleUrls: ['./message-alert.component.scss']
})
export class MessageAlertComponent implements OnInit, OnDestroy {

  key: string;
  sub: Subscription;


  constructor(public translate: TranslateService, private service: ErrorHandlerService) {
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    const browserLang = translate.getBrowserLang();
    translate.use(browserLang.match(/en/) ? browserLang : translate.getDefaultLang());
    this.sub = this.service.currentKey.subscribe(newKey => this.key = newKey);
  }

  ngOnInit() {
    // this.service.handleError(UNAUTHORIZED.valueOf).toPromise();
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
