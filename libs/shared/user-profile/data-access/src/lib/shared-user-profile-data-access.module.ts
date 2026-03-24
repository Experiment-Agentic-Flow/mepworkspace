import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { UserProfileApi } from '@hcworkspace/shared/user-profile/api';
import { EffectsModule } from '@ngrx/effects';
import { ConsumeUserProfileCommandsEffects } from './+state/consume-user-profile-commands.effects';
import { StoreModule } from '@ngrx/store';
import { UserProfileEffects } from './+state/user-profile.effects';
import { UserProfileFacade } from './+state/user-profile.facade';
import { USER_PROFILE_FEATURE_KEY, reducer } from './+state/user-profile.reducer';
import { UserProfileApiService } from './api-services/user-profile-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(USER_PROFILE_FEATURE_KEY, reducer),
    EffectsModule.forFeature([UserProfileEffects, ConsumeUserProfileCommandsEffects]),
  ],
  providers: [
    UserProfileFacade,
    {
      provide: UserProfileApi,
      useExisting: UserProfileApiService,
    },
  ],
})
export class SharedUserProfileDataAccessModule {}
