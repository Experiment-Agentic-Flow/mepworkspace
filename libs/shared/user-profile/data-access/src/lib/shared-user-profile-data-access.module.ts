import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ProfilePanelEffects } from './+state/user-profile.effects';
import { USER_PROFILE_FEATURE_KEY, reducer } from './+state/user-profile.reducer';
import { ProfileFacade } from './+state/user-profile.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(USER_PROFILE_FEATURE_KEY, reducer),
    EffectsModule.forFeature([ProfilePanelEffects]),
  ],
  providers: [ProfileFacade],
})
export class UserProfileDataAccessModule {}
