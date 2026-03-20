import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ConsumeUserProfileCommandsEffects } from './+state/consume-user-profile-commands.effects';
import { UserProfileEffects } from './+state/user-profile.effects';
import { USER_PROFILE_FEATURE_KEY, reducer } from './+state/user-profile.reducer';
import { UserProfileFacade } from './+state/user-profile.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(USER_PROFILE_FEATURE_KEY, reducer),
    EffectsModule.forFeature([UserProfileEffects, ConsumeUserProfileCommandsEffects]),
  ],
  providers: [UserProfileFacade],
})
export class SharedUserProfileDataAccessModule {}
