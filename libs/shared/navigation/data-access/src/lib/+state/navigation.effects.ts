import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromNavigation from './navigation.reducer';
import * as NavigationActions from './navigation.actions';

@Injectable()
export class NavigationEffects {
  loadNavigation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NavigationActions.loadNavigation),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return NavigationActions.loadNavigationSuccess({ navigation: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return NavigationActions.loadNavigationFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
