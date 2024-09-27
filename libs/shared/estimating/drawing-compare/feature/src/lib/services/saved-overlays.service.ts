import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable()
export class SavedOverlaysService {
  notifyOverlayClosed$ = new Subject<void>();

  constructor() {}

  closeOverlayClicked() {
    this.notifyOverlayClosed$.next();
  }
}
