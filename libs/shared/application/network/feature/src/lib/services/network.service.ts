import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { fromEvent, map, merge, startWith } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NetworkService {
  private disconnected$ = merge(
    fromEvent(window, 'offline').pipe(map(() => true)),
    fromEvent(window, 'online').pipe(map(() => false))
  ).pipe(startWith(!navigator.onLine));

  disconnected = toSignal(this.disconnected$);
}
