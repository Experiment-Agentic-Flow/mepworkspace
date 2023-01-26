import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { share } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TakeoffCalculatorService implements OnDestroy {
  takeoffQuantityResultKey = 'takeoffQuantityResult';
  variableKey = 'variable';
  unlinkKey = 'unlink';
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
    this.onSubject.next({ key: key, value: data.value });
  }

  public clear(key: string) {
    localStorage.removeItem(key);
    this.onSubject.next({ key: key, value: null });
  }

  private start(): void {
    window.addEventListener('storage', this.storageEventListener);
  }

  public storageEventListener = (event: { key: string; newValue: string }) => {
    if (event.key == this.takeoffQuantityResultKey || event.key == this.variableKey || event.key == this.unlinkKey) {
      let v;
      try {
        v = JSON.parse(event.newValue);
      } catch (e) {
        v = event.newValue;
      }
      this.onSubject.next({ key: event.key, value: v });
    }
  };

  private stop(): void {
    window.removeEventListener('storage', this.storageEventListener);
    this.onSubject.complete();
  }
}
