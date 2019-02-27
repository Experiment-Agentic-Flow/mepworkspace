import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';
import { socketsQuery } from './sockets.selectors';
import { SocketsPartialState } from './sockets.reducer';
import { SocketConnected, SocketDisconnected } from './sockets.actions';



@Injectable({
  providedIn: 'root'
})
export class SocketsFacade {
  connected$ = this.store.pipe(select(socketsQuery.getConnectedStatus));

  constructor(private store: Store<SocketsPartialState>) {}

  connectSocket() {
    this.store.dispatch(new SocketConnected());
  }

  disconnectSocket() {
    this.store.dispatch(new SocketDisconnected());
  }

}
