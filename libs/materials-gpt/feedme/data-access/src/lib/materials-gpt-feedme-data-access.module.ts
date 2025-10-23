import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { MaterialsGptUploadsEffects } from './+state/uploads.effects';
import { MaterialsGptUploadsFacade } from './+state/uploads.facade';
import { UPLOADS_FEATURE_KEY, initialState, uploadsReducer } from './+state/uploads.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(UPLOADS_FEATURE_KEY, uploadsReducer, { initialState }),
    EffectsModule.forFeature([MaterialsGptUploadsEffects]),
  ],
  providers: [MaterialsGptUploadsFacade],
})
export class MaterialsGptFeedmeDataAccessModule {}
