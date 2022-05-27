import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import {  map, tap } from 'rxjs/operators';

import * as AssembliesActions from './assemblies.actions';
import * as AssembliesFeature from './assemblies.reducer';

@Injectable()
export class AssembliesEffects {
  init$ = createEffect(
      () =>
        this.actions$.pipe(
          ofType(AssembliesActions.setAssetManager),
          tap((action) => {
            debugger;
            console.log(action);
          })
        ),
        { dispatch: false }
    );

  constructor(private readonly actions$: Actions) {}
}
