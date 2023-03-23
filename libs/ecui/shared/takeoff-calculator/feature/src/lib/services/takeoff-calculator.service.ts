import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { share } from 'rxjs/operators';
import { TakeoffQuantityResultKey } from "../components/takeoff-calculator/takeoff-calculator.component";

@Injectable({
  providedIn: 'root',
})
export class TakeoffCalculatorService implements OnDestroy {
  private onSubject = new Subject<{ key: string; value: any }>();
  public changes$ = this.onSubject.asObservable().pipe(share());

  constructor() {
    this.start();
  }

  ngOnDestroy() {
    this.stop();
  }

  public store(key: string, data: any): void {
    localStorage.setItem(key, JSON.stringify(data));
    this.onSubject.next({ key: key, value: data });
  }

  public clear(key: string) {
    localStorage.removeItem(key);
    this.onSubject.next({ key: key, value: null });
  }

  private start(): void {
    window.addEventListener('storage', this.storageEventListener);
  }

  public storageEventListener = (event: { key: string; newValue: string }) => {
    if (event.key == TakeoffQuantityResultKey.Add || 
      event.key == TakeoffQuantityResultKey.Subtract || 
      event.key == TakeoffQuantityResultKey.ReplacePass ||
      event.key == TakeoffQuantityResultKey.RemovePass ||
      event.key == TakeoffQuantityResultKey.AnnotationsChanged) {
      let results: object;
      try {
        results = JSON.parse(event.newValue);
      } catch (e) {
        results = {value: event.newValue};
      }
      this.onSubject.next({ key: event.key, value: results });
    }
  };

  private stop(): void {
    window.removeEventListener('storage', this.storageEventListener);
    this.onSubject.complete();
  }
}
