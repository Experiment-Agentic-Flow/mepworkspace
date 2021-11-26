import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade, LogRocketService } from '@hcworkspace/shared/mep-authenticate/data-access';
import * as LogRocket from 'logrocket';
import { Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'ConstructionXchange';
  private unsubscribe = new Subject();

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade,  private logRocketService: LogRocketService) {}

  ngOnInit(): void {
    this.logRocketService.initLogRocket();
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
