import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { CmsAuthService } from '../services/cms-auth.service';
import {
  InitializeSession,
  InitializeSessionFailure,
  InitializeSessionSuccess,
  MepChatBotActionTypes,
  RefreshSession,
  RefreshSessionFailure,
  RefreshSessionSuccess,
} from './mep-chat-bot.actions';

@Injectable()
export class MepChatBotEffects {
  constructor(
    private actions$: Actions,
    private cmsAuthService: CmsAuthService
  ) {}

  initializeSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepChatBotActionTypes.InitializeSession),
      map((action: InitializeSession) => action.agentName),
      switchMap((agentName) => {
        return this.cmsAuthService.initializeSession(agentName).pipe(
          map((sessionResponse) => {
            if (sessionResponse) {
              return new InitializeSessionSuccess(sessionResponse);
            } else {
              return new InitializeSessionFailure('No session response received');
            }
          }),
          catchError((error) => {
            console.error('Chat Bot Session Initialization Error:', error);
            return of(new InitializeSessionFailure(error));
          })
        );
      })
    )
  );

  refreshSessionTimer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepChatBotActionTypes.InitializeSessionSuccess, MepChatBotActionTypes.RefreshSessionSuccess),
      switchMap((action: InitializeSessionSuccess | RefreshSessionSuccess) => {
        const expiresInMs = (action.sessionResponse.expiresIn - 30) * 1000; // 30 sec buffer

        return timer(expiresInMs).pipe(map(() => new RefreshSession(action.sessionResponse.token)));
      })
    )
  );

  refreshSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepChatBotActionTypes.RefreshSession),
      map((action: RefreshSession) => action.token),
      switchMap((token) => {
        return this.cmsAuthService.refreshSession(token).pipe(
          map((sessionResponse) => {
            if (sessionResponse) {
              return new RefreshSessionSuccess(sessionResponse);
            } else {
              return new RefreshSessionFailure('Failed to refresh session');
            }
          }),
          catchError((error) => {
            console.error('Chat Bot Session Refresh Error:', error);
            return of(new RefreshSessionFailure(error));
          })
        );
      })
    )
  );
}
