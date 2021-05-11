import { Component, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

import { createSignalRHub, ISignalRHub, startSignalRHub } from 'ngrx-signalr';
import { forkJoin, Observable, zip } from 'rxjs';
import { take, tap } from 'rxjs/operators';
import { SignalRExtendedConnectionOptions } from 'ngrx-signalr/lib/models';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'livecount';
  notificationHubStatus$: Observable<string>;

  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private notificationHubFacade: NotificationsFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {
    this.notificationHubStatus$ = this.notificationHubFacade.notificationsStatus$;

    //TODO: maybe move this out of app.component?
    zip(this.mepAuthenticationFacade.userId$, this.mepAuthenticationFacade.token$)
      .pipe(take(1))
      .subscribe((x) => {
        const hub = {
          hubName: environment.notificationsSettings.notificationsHubName,
          url: environment.notificationsSettings.notificationsURI,
        } as ISignalRHub;

        const extendedOptions: SignalRExtendedConnectionOptions = {
          qs: {
            userId: x[0],
            authToken: x[1],
          },
        };

        hub.extendedOptions = extendedOptions;

        this.store.dispatch(createSignalRHub(hub));
        this.store.dispatch(startSignalRHub(hub));
      });
  }

  ngOnInit() {
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });
  }
}
