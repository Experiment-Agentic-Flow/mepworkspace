import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import * as MepGridViewsActions from './mep-grid-views.actions';
import * as MepGridViewsFeature from './mep-grid-views.reducer';

@Injectable()
export class MepGridViewsEffects {
  private actions$ = inject(Actions);
}
