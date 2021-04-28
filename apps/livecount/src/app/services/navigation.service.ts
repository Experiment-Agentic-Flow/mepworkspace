import { Injectable } from '@angular/core';
import { from, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  menuItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  hideSystems$: Observable<boolean>;

  constructor() {
    this.menuItems$ = of([]);
    this.hideSystems$ = of(true);
  }
}
