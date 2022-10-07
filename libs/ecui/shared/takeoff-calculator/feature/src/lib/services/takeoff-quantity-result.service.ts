import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { share } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TakeoffQuantityResultService implements OnDestroy {
  key = 'takeoffQuantityResult';
  private onSubject = new Subject<{ key: string; value: any }>();
  public changes$ = this.onSubject.asObservable().pipe(share());

  constructor() {
    this.start();
  }

  ngOnDestroy() {
    this.stop();
  }

  public store(data: any): void {
    localStorage.setItem(this.key, JSON.stringify(data));
    this.onSubject.next({ key: this.key, value: data.value });
  }

  public clear() {
    localStorage.removeItem(this.key);
    this.onSubject.next({ key: this.key, value: null });
  }

  private start(): void {
    window.addEventListener('storage', this.storageEventListener);
  }

  private storageEventListener = (event: { key: string; newValue: string }) => {
    if (event.key == this.key) {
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
