import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Vendorweb3dHomePageFacade } from './homepage.facade';

@Injectable()
export class Vendorweb3dHomePageEffects {

    constructor(
        protected actions$: Actions,
        protected homePageFacade: Vendorweb3dHomePageFacade,
    ) {
    }
}