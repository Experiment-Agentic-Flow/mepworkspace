import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { Action, Store } from '@ngrx/store';

@Injectable({
  providedIn: 'root',
})
export class BroadcastService implements OnDestroy {
  private broadcastChannel: BroadcastChannel;
  //private onMessageSubject = new Subject<Action>();
  //readonly onMessage$ = this.onMessageSubject.asObservable();

  constructor(private readonly ngZone: NgZone, private store: Store) {
    this.broadcastChannel = new BroadcastChannel('broadcastChannel');
    this.broadcastChannel.onmessage = (message) => {
      this.ngZone.run(() => this.store.dispatch(message.data));
    };
  }

  ngOnDestroy(): void {
    this.broadcastChannel.close();
  }

  publish(action: Action): void {
    this.broadcastChannel.postMessage(action);
  }
}
