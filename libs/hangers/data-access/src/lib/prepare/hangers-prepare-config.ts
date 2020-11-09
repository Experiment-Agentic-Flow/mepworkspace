import { PollUploadModelStatusCanceled, PollUploadModelStatus } from '../+state/hangers-prepare.actions';
import { Store, select } from '@ngrx/store';

import { getProgressStatus } from '../+state/hangers.selectors';
import { map } from 'rxjs/operators';
import { InitDistribution } from '../+state/hangers-initialize.actions';
import { Injectable } from '@angular/core';
import { HangersState } from '../+state/hangers.reducer';

@Injectable()
export class HangersPrepareConfig {
    constructor(private readonly hangersStore: Store<HangersState>) {    }

    public onInit(): void {
        this.hangersStore.dispatch(InitDistribution({successAction: PollUploadModelStatus()}));
        this.hangersStore.pipe(
            // select(getHangersState), map(() => getProgressStatus)).subscribe(result => {
            //     // todo result = ProgressStatus do we need it?
            // });
            select(getProgressStatus), map(result => result.toUpperCase())); // todo result = ProgressStatus do we need it?
    }

    public cancel(): void {
        this.hangersStore.dispatch(PollUploadModelStatusCanceled());
    }
}
