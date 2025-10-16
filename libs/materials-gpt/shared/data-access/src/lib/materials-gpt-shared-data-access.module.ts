import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SidebarEffects } from './+state/sidebar/sidebar.effects';
import { SidebarFacade } from './+state/sidebar/sidebar.facade';
import { sidebarReducer, initialState, SIDEBAR_FEATURE_KEY } from './+state/sidebar/sidebar.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SIDEBAR_FEATURE_KEY, sidebarReducer, { initialState }),
    EffectsModule.forFeature([SidebarEffects]),
  ],
  providers: [SidebarFacade],
})
export class MaterialsGptSharedDataAccessModule {}
