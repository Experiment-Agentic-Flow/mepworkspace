import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';

@Injectable()
export class SxmobileProjectsEffects {

    constructor(
        protected actions$: Actions,
        protected projectsFacade: SxmobileProjectsFacade,
    ) {
    }
}
