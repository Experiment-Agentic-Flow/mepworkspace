import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { QuickAddsAssistantUploadsEffects } from './+state/uploads.effects';
import { QuickAddsAssistantUploadsFacade } from './+state/uploads.facade';
import * as fromUploads from './+state/uploads.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromUploads.UPLOADS_FEATURE_KEY, fromUploads.reducer, fromUploads.initialState),
    EffectsModule.forFeature([QuickAddsAssistantUploadsEffects]),
  ],
  providers: [QuickAddsAssistantUploadsFacade],
})
export class QuickAddsAssistantUploadsDataAccessModule {}
