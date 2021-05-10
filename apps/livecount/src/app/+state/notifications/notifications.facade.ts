import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { signalrReducer } from 'ngrx-signalr';
import { notificationsQuery } from './notifications.selectors';

export const notificationReducerKey: string = 'notificationReducerKey';

@Injectable()
export class NotificationsFacade {
  notificationsActions$ = this.store.select(notificationsQuery.notificationsConnectionStatus);

  constructor(private store: Store<typeof signalrReducer>) {}
}
