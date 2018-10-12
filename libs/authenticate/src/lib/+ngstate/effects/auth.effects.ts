import { ClearToken, AuthActionTypes } from './../actions/actions';
import { Router } from '@angular/router';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { AuthActions } from "../actions";
import { map, switchMap, mergeMap } from "rxjs/operators";
import { CredentialService } from "../../services/credential.service";

@Injectable()
export class AuthEffects {

    // @Effect()
    // authSignin = this.actions$
    //   .ofType(AuthActions.TRY_SIGNIN)
    //   .pipe(map((action: AuthActions.TrySignup) => {
    //       return action.payload;
    //     })
    //     , switchMap((authData: { username: string, password: string }) => {
    //       return from(firebase.auth().signInWithEmailAndPassword(authData.username, authData.password));
    //     })
    //     , switchMap(() => {
    //       return from(firebase.auth().currentUser.getIdToken());
    //     })
    //     , mergeMap((token: string) => {
    //       this.router.navigate(['/']);
    //       return [
    //         {
    //           type: AuthActions.SIGNIN
    //         },
    //         {
    //           type: AuthActions.SET_TOKEN,
    //           payload: token
    //         }
    //       ];
    //     }));

    @Effect()
    authLogout$ = this.actions$
      .ofType(AuthActions.AuthActionTypes.LOG_OUT)
      .pipe(
          map( (action: AuthActions.Logout) => action.payload ),
          switchMap(payload => this.credentialSerivce.logout(payload)),
          mergeMap( () => {
              this.router.navigate([''])
              return [
                  {
                      type: AuthActionTypes.CLEAR_TOKEN
                  }
              ]
          } )
        //   switchMap( () => [
        //       new ClearToken()
        //   ])
      );

    constructor(
        private actions$: Actions,
        private credentialSerivce: CredentialService,
        private router: Router
    ) { }
}
