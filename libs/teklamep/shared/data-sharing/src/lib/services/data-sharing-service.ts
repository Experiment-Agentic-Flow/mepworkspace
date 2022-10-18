/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DataSharingService {
  public consent: Subject<boolean> = new Subject<boolean>();
  public showModalSubject: Subject<boolean> = new Subject<boolean>();

  constructor() {}

  public showModal(consent = false) {
    //if there are no observers we need to make the showModalSubject as BehaviourSubject to emit the value as soon as the subject is subscribed
    if (this.showModalSubject.observers.length === 0) {
      this.showModalSubject = new BehaviorSubject(consent);
    } else {
      this.showModalSubject.next(consent);
    }
  }
}
