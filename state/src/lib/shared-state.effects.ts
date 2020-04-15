/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { switchMap, map, catchError } from 'rxjs/operators';
import { of } from 'rxjs/internal/observable/of';
import * as actions from './shared-state.actions';
import { UserInfoService } from 'libs/shared/user-info/src/lib/services/user-info.service';

@Injectable()
export class SEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly userInfoService: UserInfoService
  ) {}

  /**
   * Load user info
   */
  loadUserInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.getUserInfo),
      switchMap(() =>
        this.userInfoService
          .getUserInfo()
          .pipe(
            map(userInfoResult =>
              actions.loadUserInfoSuccess({ userDetails: userInfoResult })
            )
          )
      ),
      catchError(() => of(actions.loadUserInfoFail()))
    )
  );
}
