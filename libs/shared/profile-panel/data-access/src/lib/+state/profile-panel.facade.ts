import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ProfilePanelActions from './profile-panel.actions';
import { ProfilePanelSelectors } from './profile-panel.selectors';

@Injectable({ providedIn: 'root' })
export class ProfileFacade {
  private readonly store = inject(Store);

  public readonly profile = this.store.selectSignal(ProfilePanelSelectors.selectProfile);
  public readonly loading = this.store.selectSignal(ProfilePanelSelectors.selectLoading);
  public readonly error = this.store.selectSignal(ProfilePanelSelectors.selectError);

  loadUserProfile(): void {
    this.store.dispatch(ProfilePanelActions.loadUserProfile());
  }
}
