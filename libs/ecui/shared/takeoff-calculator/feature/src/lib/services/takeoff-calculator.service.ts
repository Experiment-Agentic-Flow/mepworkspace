import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { share } from 'rxjs/operators';
import { TakeoffCalculatorMessageKey } from '../components/takeoff-calculator/takeoff-calculator-message-key';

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
    if (
      event.key == TakeoffCalculatorMessageKey.Add ||
      event.key == TakeoffCalculatorMessageKey.Subtract ||
      event.key == TakeoffCalculatorMessageKey.Update ||
      event.key == TakeoffCalculatorMessageKey.MoveToNextItem ||
      event.key == TakeoffCalculatorMessageKey.ReplacePass ||
      event.key == TakeoffCalculatorMessageKey.RemovePass ||
      event.key == TakeoffCalculatorMessageKey.PassesChanged ||
      event.key == TakeoffCalculatorMessageKey.AnnotationsChanged
    ) {
      let results: object;
      try {
        results = JSON.parse(event.newValue);
      } catch (e) {
        results = { value: event.newValue };
      }
      this.onSubject.next({ key: event.key, value: results });
    }
  };

  private stop(): void {
    window.removeEventListener('storage', this.storageEventListener);
    this.onSubject.complete();
  }
}
