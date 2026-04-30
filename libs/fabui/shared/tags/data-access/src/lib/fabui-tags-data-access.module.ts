import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { TagsEffects } from './+state/tags.effects';
import { TagsFacade } from './+state/tags.facade';
import * as fromTags from './+state/tags.reducer';
import { TagsDataAccessConfig } from './config/tags.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromTags.TAGS_FEATURE_KEY, fromTags.tagsReducer),
    EffectsModule.forFeature([TagsEffects]),
  ],
  providers: [TagsFacade],
})
export class FabuiTagsDataAccessModule {
  static forRoot(config: TagsDataAccessConfig): ModuleWithProviders<FabuiTagsDataAccessModule> {
    return {
      ngModule: FabuiTagsDataAccessModule,
      providers: [{ provide: TagsDataAccessConfig, useValue: config }],
    };
  }
}
