import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ProfilePanelEffects } from './+state/profile-panel.effects';
import { PROFILE_PANEL_FEATURE_KEY, reducer } from './+state/profile-panel.reducer';
import { ProfileFacade } from './+state/profile-panel.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PROFILE_PANEL_FEATURE_KEY, reducer),
    EffectsModule.forFeature([ProfilePanelEffects]),
  ],
  providers: [ProfileFacade],
})
export class ProfilePanelDataAccessModule {}
