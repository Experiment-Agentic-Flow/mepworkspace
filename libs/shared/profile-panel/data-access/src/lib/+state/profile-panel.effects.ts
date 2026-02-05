import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import * as ProfilePanelActions from './profile-panel.actions';
import { UserProfileService } from '../services/user-profile.service';

@Injectable()
export class ProfilePanelEffects {
  private readonly actions$ = inject(Actions);
  private readonly userProfileService = inject(UserProfileService);

  loadUserProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfilePanelActions.loadUserProfile),
      switchMap(() =>
        this.userProfileService.getUserProfile().pipe(
          map((profile) => ProfilePanelActions.loadUserProfileSuccess({ profile })),
          catchError((error) =>
            of(
              ProfilePanelActions.loadUserProfileFailure({
                error: error.message || 'Failed to load user profile',
              })
            )
          )
        )
      )
    )
  );
}
