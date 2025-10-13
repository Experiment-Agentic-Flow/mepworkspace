import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { MaterialsGptHomePageEffects } from './+state/home-page.effects';
import { MaterialsGptHomePageFacade } from './+state/home-page.facade';
import { HOME_PAGE_FEATURE_KEY, initialState, homePageReducer } from './+state/home-page.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(HOME_PAGE_FEATURE_KEY, homePageReducer, { initialState }),
    EffectsModule.forFeature([MaterialsGptHomePageEffects]),
  ],
  providers: [MaterialsGptHomePageFacade],
})
export class MaterialsGptHomePageDataAccessModule {}
