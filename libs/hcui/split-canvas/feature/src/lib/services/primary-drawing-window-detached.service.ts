import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PrimaryDrawingWindowDetachedService {
  //this information will live in state
  private isPrimaryDrawingWindowDetached = new BehaviorSubject<boolean>(false);
  public isPrimaryDrawingWindowDetached$: Observable<boolean> = this.isPrimaryDrawingWindowDetached.asObservable();

  constructor() {
    this.getIsPrimaryDrawingWindowDetached();
  }

  getIsPrimaryDrawingWindowDetached() {
    const isDetached = Boolean(window['stateOptions'] && window['stateOptions'].isPrimaryDrawingDetached);
    this.isPrimaryDrawingWindowDetached.next(isDetached);
  }

  setIsPrimaryDrawingWindowDetached(isDetached: boolean) {
    this.isPrimaryDrawingWindowDetached.next(isDetached);
  }
}
