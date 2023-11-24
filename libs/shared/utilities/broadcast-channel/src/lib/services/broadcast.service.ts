import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { Action } from '@ngrx/store';

@Injectable({
  providedIn: 'root',
})
export class BroadcastService implements OnDestroy {
  private broadcastChannel: BroadcastChannel;
  private onMessageSubject = new Subject<Action>();
  readonly onMessage$ = this.onMessageSubject.asObservable();

  constructor(private readonly ngZone: NgZone) {
    this.broadcastChannel = new BroadcastChannel('broadcastChannel');
    this.broadcastChannel.onmessage = (message) =>
      this.ngZone.run(() => {
        this.onMessageSubject.next(message.data);
      });
  }

  ngOnDestroy(): void {
    this.broadcastChannel.close();
  }

  publish(action: Action): void {
    this.broadcastChannel.postMessage(action);
  }
}
