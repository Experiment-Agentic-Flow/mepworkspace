import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DetachedWindowService {
  private isPrimaryDrawingWindowDetached = new BehaviorSubject<boolean>(false);
  public readonly isPrimaryDrawingWindowDetached$: Observable<boolean> =
    this.isPrimaryDrawingWindowDetached.asObservable();

  constructor() {
    this.getIsPrimaryDrawingWindowDetached();
  }

  isThisWindowDetached(): boolean {
    return Boolean(window['stateOptions'] && window['stateOptions'].isDetached);
  }

  getIsPrimaryDrawingWindowDetached() {
    const isDetached = Boolean(window['stateOptions'] && window['stateOptions'].isPrimaryDrawingDetached);
    this.isPrimaryDrawingWindowDetached.next(isDetached);
  }

  setIsPrimaryDrawingWindowDetached(isDetached: boolean) {
    this.isPrimaryDrawingWindowDetached.next(isDetached);
  }
}
