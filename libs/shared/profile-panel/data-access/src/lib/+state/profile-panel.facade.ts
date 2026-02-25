import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ProfilePanelActions from './profile-panel.actions';
import { ProfilePanelSelectors } from './profile-panel.selectors';

@Injectable({ providedIn: 'root' })
export class ProfileFacade {
  private readonly store = inject(Store);

  public readonly profile = this.store.selectSignal(ProfilePanelSelectors.getProfile);
  public readonly error = this.store.selectSignal(ProfilePanelSelectors.getError);

  loadUserProfile(): void {
    this.store.dispatch(ProfilePanelActions.loadUserProfile());
  }
}
