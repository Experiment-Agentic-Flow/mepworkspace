import { Component, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { NotificationsFacade } from './+state/notifications/notifications.facade';

import { createSignalRHub, ISignalRHub } from 'ngrx-signalr';
import { Observable } from 'rxjs';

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
    private notificationHubFacade: NotificationsFacade  ) {
    this.notificationHubStatus$ = this.notificationHubFacade.notificationsStatus$;

    const hub = {
      hubName: environment.notificationsSettings.notificationsHubName,
      url: environment.notificationsSettings.notificationsURI,
    } as ISignalRHub;

    // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in notifications.effects
    this.store.dispatch(createSignalRHub(hub));
  }

  ngOnInit() {
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });
  }
}
