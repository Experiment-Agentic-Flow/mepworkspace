import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { CONTENTSEARCH_FEATURE_KEY } from './+state/content-search.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SearchProviderEffects } from './+state/providers/search-provider.effects';

@NgModule({
  imports: [CommonModule, StoreModule.forFeature(CONTENTSEARCH_FEATURE_KEY, {}), EffectsModule.forFeature([SearchProviderEffects]), ],
})
export class SharedContentUnifiedSearchDataAccessModule {}
