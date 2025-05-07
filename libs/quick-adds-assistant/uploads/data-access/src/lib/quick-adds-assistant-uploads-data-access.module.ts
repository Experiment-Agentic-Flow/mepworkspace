import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { QuickAddsAssistantUploadsEffects } from './+state/uploads.effects';
import { QuickAddsAssistantUploadsFacade } from './+state/uploads.facade';
import { UPLOADS_FEATURE_KEY, initialState, uploadsReducer } from './+state/uploads.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(UPLOADS_FEATURE_KEY, uploadsReducer, { initialState }),
    EffectsModule.forFeature([QuickAddsAssistantUploadsEffects]),
  ],
  providers: [QuickAddsAssistantUploadsFacade],
})
export class QuickAddsAssistantUploadsDataAccessModule {}
