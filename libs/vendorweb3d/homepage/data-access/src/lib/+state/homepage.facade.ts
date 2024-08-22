import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromHomePage from './homepage.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class Vendorweb3dHomePageFacade {

    constructor(
        protected store: Store<fromHomePage.HomePagePartialState>,
        protected actions$: Actions,
    ) {
    }
}