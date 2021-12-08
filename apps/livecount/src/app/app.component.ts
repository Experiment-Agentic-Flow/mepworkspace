import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { createSignalRHub, ISignalRHub } from 'ngrx-signalr';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { LiveCountMenuType } from '@hcworkspace/shared/navigation/model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MepAuthenticateFacade, LogRocketService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit,OnDestroy {
  title = 'livecount';
  notificationHubStatus$: Observable<string>;
  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private navigationFacade : NavigationFacade,
    private estimatesFacade: EstimatesFacade,
    private notificationHubFacade: NotificationsFacade,
    private logRocketService: LogRocketService,
    private aptrinsicService: AptrinsicService,
    private mepAuthenticateFacade: MepAuthenticateFacade  ) {
    this.notificationHubStatus$ = this.notificationHubFacade.notificationsStatus$;

    const hub = {
      hubName: environment.notificationsSettings.notificationsHubName,
      url: environment.notificationsSettings.notificationsURI,
    } as ISignalRHub;

    // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in notifications.effects
    this.store.dispatch(createSignalRHub(hub));
  }

  ngOnInit() {
    combineLatest([
      this.navigationFacade.menuType$,
      this.estimatesFacade.selectedEstimate$,
      this.navigationFacade.isMenuTypeLoaded$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([menuType, selectedEstimate, isMenuTypeLoaded]) => isMenuTypeLoaded)
      )
      .subscribe(([menuType, selectedEstimate]) => {
        if (selectedEstimate && menuType === LiveCountMenuType.Jobs) {
          this.navigationFacade.setTitle(selectedEstimate.name);
        } else {
          this.navigationFacade.setTitle(undefined);
        }
      });
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([x, lr]) => {
        if (lr) {
          this.aptrinsicService.initializeGainsight();
        }
      });

    this.logRocketService.initLogRocket();
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
