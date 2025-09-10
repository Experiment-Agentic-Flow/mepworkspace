/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import * as HangersApplyModelActions from './hangers-apply-model.actions';

@Injectable({
  providedIn: 'root'
})
export class HangersApplyModelFacade {
  constructor(
    protected readonly store: Store<any>,
    protected readonly actions$: Actions
  ) {}

  dispatchPollApplyModel(spinnerLabel: string, spinnerVisible: boolean): void {
    this.store.dispatch(
      HangersApplyModelActions.PollApplyModel({ 
        spinnerLabel, 
        spinnerVisible 
      })
    );
  }

  dispatchApplyModelSuccess(): void {
    this.store.dispatch(HangersApplyModelActions.ApplyModelSuccess());
  }

  dispatchApplyModelFailed(): void {
    this.store.dispatch(HangersApplyModelActions.ApplyModelFailed());
  }

  dispatchApplyModelFinished(spinnerLabel: string = '', spinnerVisible: boolean = false): void {
    this.store.dispatch(
      HangersApplyModelActions.ApplyModelFinished({ 
        spinnerLabel, 
        spinnerVisible 
      })
    );
  }

  delayPollApplyModel(spinnerLabel: string, spinnerVisible: boolean, delay: number = 500): void {
    setTimeout(() => this.dispatchPollApplyModel(spinnerLabel, spinnerVisible), delay);
  }
}
