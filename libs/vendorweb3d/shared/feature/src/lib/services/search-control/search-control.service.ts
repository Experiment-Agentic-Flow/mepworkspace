import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SearchControlService {
  ignoreToggle = new BehaviorSubject<boolean>(false);

  setIgnoreToggle(value: boolean): void {
    this.ignoreToggle.next(value);
  }
}
