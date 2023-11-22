import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

@Injectable()
export class EstimateAssembliesTakeoffEffects {
  constructor(private actions$: Actions, private store: Store) {}
}
