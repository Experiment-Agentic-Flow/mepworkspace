import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, of, switchMap } from "rxjs";
import { CmsAuthService } from "../services/cms-auth.service";
import { 
  InitializeChatBotSession, 
  InitializeChatBotSessionFailure, 
  InitializeChatBotSessionSuccess, 
  MepChatBotActionTypes 
} from "./mep-chat-bot.actions";

@Injectable()
export class MepChatBotEffects { 
  constructor(
    private actions$: Actions,
    private cmsAuthService: CmsAuthService
  ) {}

  loadUserProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepChatBotActionTypes.InitializeChatBotSession),
      map((action: InitializeChatBotSession) => action.agentName),
      switchMap((agentName) => {
        return this.cmsAuthService.initializeChatBotSession(agentName).pipe(
          map((sessionResponse) => {
            if(sessionResponse) {
              return new InitializeChatBotSessionSuccess(sessionResponse);
            } else {
              return new InitializeChatBotSessionFailure('No session response received');
            }
          }),
          catchError((error) => {
            console.error('Chat Bot Session Initialization Error:', error);
            return of(new InitializeChatBotSessionFailure(error));
          })
        );
      })
    )
  );
}