import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { CONTENTSEARCH_FEATURE_KEY } from './+state/content-search.reducer';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CONTENTSEARCH_FEATURE_KEY, {}),
    EffectsModule.forFeature([]),
  ]
})
export class SharedContentSearchDataAccessModule {}
