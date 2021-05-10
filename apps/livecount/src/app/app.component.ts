import { Component, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { NotificationsFacade } from './+state/notifications/notifications.facade';

import * as $ from 'jquery';

import { createSignalRHub } from 'ngrx-signalr';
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
    private notificationHubFacade: NotificationsFacade
  ) {
    this.notificationHubStatus$ = this.notificationHubFacade.notificationsActions$;
  }

  ngOnInit() {
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });

    const hub = {
      hubName: environment.notificationsSettings.notificationsHubName,
      url: environment.notificationsSettings.notificationsURI,
    };

    this.store.dispatch(createSignalRHub(hub));
  }
}
