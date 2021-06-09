import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { CONTENTSEARCH_FEATURE_KEY, contentSearchReducers } from './+state/content-search.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SearchEffects } from './+state/search/search.effects';
import { SearchFilterEffects } from './+state/filters/search-filter.effect';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CONTENTSEARCH_FEATURE_KEY, contentSearchReducers),
    EffectsModule.forFeature([SearchEffects, SearchFilterEffects]),
  ]
})
export class SharedContentSearchDataAccessModule {}
