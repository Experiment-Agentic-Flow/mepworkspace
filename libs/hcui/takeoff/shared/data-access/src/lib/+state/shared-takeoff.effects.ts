import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class SharedTakeoffEffects {
  
  constructor(private actions$: Actions) {}
}
