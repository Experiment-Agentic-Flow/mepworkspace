import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DrawingsAllTextSearchEffects } from './+state/drawings-all-text-search.effects';
import { DrawingsTextSearchEffects } from './+state/drawings-text-search.effects';
import { TEXT_SEARCH_FEATURE_KEY, textSearchReducer } from './+state/text-search.reducer';

@NgModule({
  imports: [
    StoreModule.forFeature(TEXT_SEARCH_FEATURE_KEY, textSearchReducer),
    EffectsModule.forFeature([DrawingsTextSearchEffects, DrawingsAllTextSearchEffects]),
  ],
})
export class TextSearchDataAccessModule {}
