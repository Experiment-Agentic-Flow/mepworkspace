import { Injectable, inject } from '@angular/core';
import { UserProfileCommands } from '@hcworkspace/shared/user-profile/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as UserProfileActions from './user-profile.actions';

@Injectable()
export class ConsumeUserProfileCommandsEffects {
  private readonly actions$ = inject(Actions);

  loadUserProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UserProfileCommands.loadUserProfile),
      map(() => UserProfileActions.loadUserProfile())
    )
  );
}
