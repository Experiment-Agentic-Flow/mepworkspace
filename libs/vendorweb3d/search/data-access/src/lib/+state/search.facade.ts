import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromSearch from './search.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class Vendorweb3dSearchFacade {

    constructor(
        protected store: Store<fromSearch.SearchPartialState>,
        protected actions$: Actions,
    ) {
    }
}