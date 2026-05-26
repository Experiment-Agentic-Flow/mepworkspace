import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { initialState, SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';
import * as SidebarActions from './sidebar.actions';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';
import {
  AgenticPlatformSdk,
  createAuthProvider,
} from '@trimble-agentic-external-npm-local/agentic-platform-sdk-ts';
import { environment } from '../../../../../../../../apps/materials-gpt/src/environments/environment';
import { from, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AgentThread } from '@hcworkspace/materials-gpt/shared/model';

@Injectable()
export class SidebarEffects {
  constructor(
    protected actions$: Actions,
    protected stateRestoreService: StateRestoreService,
    private store: Store<{ sidebar: SidebarState }>,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  private createPlatformSdk(accessToken: string): AgenticPlatformSdk {
    return new AgenticPlatformSdk({
      environment: environment.agentChatFeatures.chatEnv,
      authProvider: createAuthProvider(() => Promise.resolve(accessToken)),
    });
  }

  ngrxOnInitEffects(): Action {
    return { type: SidebarActions.sidebarEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SidebarActions.sidebarEffectsInit),
      withLatestFrom(this.store.select(SIDEBAR_FEATURE_KEY)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return SidebarActions.updateSidebarState({ restoredState });
      })
    )
  );

  loadThreads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SidebarActions.loadThreads),
      switchMap(() =>
        this.mepAuthenticateFacade.sessionToken$.pipe(
          switchMap((sessionToken) => {
            const platformSdk = this.createPlatformSdk(sessionToken.accessToken);
            return from(
              platformSdk.agents.listThreadsV2({
                agents: [environment.agentChatFeatures.chatAgentId],
              })
            ).pipe(
              map((listResult) =>
                SidebarActions.loadThreadsSuccess({
                  threads: listResult.data.items.map((item: AgentThread) => ({
                    id: item.id,
                    name: item.title,
                  })),
                })
              ),
              catchError((error) =>
                of(
                  SidebarActions.loadThreadsFailure({
                    errorMessage: error,
                  })
                )
              )
            );
          })
        )
      )
    )
  );

  deleteThread$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SidebarActions.deleteThread),
      switchMap((action) =>
        this.mepAuthenticateFacade.sessionToken$.pipe(
          switchMap((sessionToken) => {
            const platformSdk = this.createPlatformSdk(sessionToken.accessToken);
            return from(platformSdk.agents.deleteThreadV2(action.id)).pipe(
              map(() => SidebarActions.loadThreads()),
              catchError((error) =>
                of(
                  SidebarActions.loadThreadsFailure({
                    errorMessage: error,
                  })
                )
              )
            );
          })
        )
      )
    )
  );
}
