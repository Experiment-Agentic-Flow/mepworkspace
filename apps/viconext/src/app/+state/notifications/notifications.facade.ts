import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { signalrReducer } from 'ngrx-signalr';

@Injectable()
export class NotificationsFacade {
  constructor(private store: Store<typeof signalrReducer>) {}
}
