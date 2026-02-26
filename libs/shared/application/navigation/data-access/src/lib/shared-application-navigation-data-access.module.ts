import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromNavigation from './+state/navigation.reducer';
import { NavigationEffects } from './+state/navigation.effects';
import { NavigationFacade } from './+state/navigation.facade';
import { NavigationConfig } from './config/navigation-config';
import { SharedUserProfileDataAccessModule } from '@hcworkspace/shared/user-profile/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromNavigation.NAVIGATION_FEATURE_KEY, fromNavigation.reducer),
    SharedUserProfileDataAccessModule,
    EffectsModule.forFeature([NavigationEffects]),
  ],
  providers: [NavigationFacade],
})
export class SharedApplicationNavigationDataAccessModule {
  static forRoot(config: NavigationConfig): ModuleWithProviders<SharedApplicationNavigationDataAccessModule> {
    return {
      ngModule: SharedApplicationNavigationDataAccessModule,
      providers: [{ provide: NavigationConfig, useValue: config }],
    };
  }
}
