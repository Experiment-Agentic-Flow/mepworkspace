import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { CONTENTSEARCH_FEATURE_KEY, contentSearchReducer } from './+state/content-search.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ContentSearchEffects } from './+state/content-search.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CONTENTSEARCH_FEATURE_KEY, contentSearchReducer),
    EffectsModule.forFeature([ContentSearchEffects]),
  ]
})
export class SharedContentSearchDataAccessModule {}
