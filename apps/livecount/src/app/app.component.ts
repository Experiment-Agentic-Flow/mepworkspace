import { Component, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { MepAuthenticateFacade } from 'libs/shared/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';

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

  constructor(private readonly renderer: Renderer2, private readonly store: Store<AppState>) {}

  ngOnInit() {

    //this.notificationHubStatus$ = notificationHubFacade.notificationHubStatus$;

    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });

    const hub = {
      hubName: 'NotificationHub',
      url: environment.notificationsURI,
    };

    this.store.dispatch(createSignalRHub(hub));
  }
}
