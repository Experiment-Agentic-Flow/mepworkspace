import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';

@Injectable()
export class SharedTakeoffEffects {
  
  constructor(private actions$: Actions) {}
}
