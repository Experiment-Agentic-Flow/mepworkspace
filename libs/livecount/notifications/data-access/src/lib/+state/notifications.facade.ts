import { inject, Injectable, signal } from '@angular/core';
import { LC_MESSAGE_HUB_NAME, LC_MESSAGE_URI } from '@hcworkspace/livecount/notifications/tokens';
import { createSignalRHub, ISignalRHub } from '@hcworkspace/livecount/signalr/data-access';
import { Store } from '@ngrx/store';

@Injectable()
export class NotificationsFacade {
  private readonly store = inject(Store);
  private readonly lcMessageUri = inject(LC_MESSAGE_URI);

  readonly disconnected = signal(false);

  createSignalRHub() {
    const hub = {
      hubName: LC_MESSAGE_HUB_NAME,
      url: this.lcMessageUri,
    } as ISignalRHub;

    // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in effects
    this.store.dispatch(createSignalRHub(hub));
  }
}
