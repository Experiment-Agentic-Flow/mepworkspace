import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromContentTools from './+state/content-tools.reducer';
import { ContentToolsEffects } from './+state/content-tools.effects';
import { ContentToolsFacade } from './+state/content-tools.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromContentTools.CONTENT_TOOLS_FEATURE_KEY, fromContentTools.contentToolsReducer),
    EffectsModule.forFeature([ContentToolsEffects]),
  ],
  providers: [ContentToolsFacade],
})
export class ConstructionContentPortalContentToolsDataAccessModule {}
