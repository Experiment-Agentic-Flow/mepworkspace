import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { AutocountEvents } from '@hcworkspace/shared/estimating/autocount/api';
import * as AutocountActions from '../autocount.actions';

@Injectable()
export class PublishAutocountEventsEffects {
  constructor(private actions$: Actions) {}

  runAIForSelectedDrawingsV2$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.runAIForSelectedDrawingsV2),
      map((action) => {
        return AutocountEvents.runAIForSelectedDrawingsV2();
      })
    ));

  
}
