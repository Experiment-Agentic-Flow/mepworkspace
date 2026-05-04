import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { WorkPackagesEffects } from './+state/work-packages.effects';
import { WorkPackagesFacade } from './+state/work-packages.facade';
import * as fromWorkPackages from './+state/work-packages.reducer';
import { WorkPackagesDataAccessConfig } from './config/work-packages.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromWorkPackages.WORK_PACKAGES_FEATURE_KEY, fromWorkPackages.workPackagesReducer),
    EffectsModule.forFeature([WorkPackagesEffects]),
  ],
  providers: [WorkPackagesFacade],
})
export class FabuiWorkPackagesDataAccessModule {
  static forRoot(config: WorkPackagesDataAccessConfig): ModuleWithProviders<FabuiWorkPackagesDataAccessModule> {
    return {
      ngModule: FabuiWorkPackagesDataAccessModule,
      providers: [{ provide: WorkPackagesDataAccessConfig, useValue: config }],
    };
  }
}
