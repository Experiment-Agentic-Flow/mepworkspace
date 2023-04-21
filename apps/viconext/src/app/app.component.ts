import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { TranslocoService } from '@ngneat/transloco';
import jwt_decode from 'jwt-decode';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'viconext';
  notificationHubStatus$: Observable<string>;
  _jwt_decode = jwt_decode;

  private readonly unsubscribe$ = new Subject<void>();
  constructor(
  ) {
  }

  ngOnInit() {

  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
