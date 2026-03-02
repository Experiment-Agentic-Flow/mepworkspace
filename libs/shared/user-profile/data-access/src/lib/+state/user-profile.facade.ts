import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UserProfileActions from './user-profile.actions';
import { UserProfileSelectors } from './user-profile.selectors';

@Injectable({ providedIn: 'root' })
export class UserProfileFacade {
  private readonly store = inject(Store);

  public readonly profile = this.store.selectSignal(UserProfileSelectors.getProfile);
  public readonly error = this.store.selectSignal(UserProfileSelectors.getError);

  loadUserProfile(): void {
    this.store.dispatch(UserProfileActions.loadUserProfile());
  }
}
