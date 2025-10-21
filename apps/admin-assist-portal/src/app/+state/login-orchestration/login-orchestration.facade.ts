import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { LoginOrchestrationState } from "./login-orchestration.reducer";
import { loginOrchestrationQuery } from "./login-orchestration.selector";
import { LoadUserProfile } from "./login-orchestration.actions";

@Injectable({
  providedIn: 'root',
})
export class LoginOrchestrationFacade {
  userProfile$ = this.store.select(loginOrchestrationQuery.getUserProfile);
  isInternalUser$ = this.store.select(loginOrchestrationQuery.getIsInternalUser);

  constructor(private store: Store<{ state: LoginOrchestrationState }>) {}
  
  getUserProfile() {
    this.store.dispatch(new LoadUserProfile());
  }
}