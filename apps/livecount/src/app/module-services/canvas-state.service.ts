import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/canvas';

@Injectable({
  providedIn: 'root',
})
export class CanvasStateService extends StateService {
  newCanvasFramework$: Observable<boolean>;
  lcFeatures$: Observable<boolean>;

  constructor() {
    super();
    this.newCanvasFramework$ = of(true);
    this.lcFeatures$ = of(true);
  }
}
