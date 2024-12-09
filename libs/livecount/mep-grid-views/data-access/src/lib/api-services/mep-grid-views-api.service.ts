import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { Injectable } from '@angular/core';
import * as MepGridViewsActions from '../+state/mep-grid-views.actions';
import { Actions, ofType } from "@ngrx/effects";
import { map } from 'rxjs';

@Injectable()
export class MepGridViewsApiService implements MepGridViewsApi {
    public constructor(private readonly actions$: Actions) {}

    public saveMepGridViewSuccess$ = this.actions$
    .pipe(
        ofType(MepGridViewsActions.saveMepGridViewSuccess),
        map(action => action.view)
    );
}