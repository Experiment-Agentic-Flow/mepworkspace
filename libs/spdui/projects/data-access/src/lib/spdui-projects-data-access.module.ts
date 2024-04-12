import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SharedProjectsDesktopUiProjectsEffects } from './+state/projects.effects';
import { SharedProjectsDesktopUiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { initialState, reducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState }),
    EffectsModule.forFeature([SharedProjectsDesktopUiProjectsEffects]),
  ],
  providers: [SharedProjectsDesktopUiProjectsFacade],
  exports: [SharedPlatformProjectsDataAccessModule],
})
export class SharedProjectsDesktopUiProjectsDataAccessModule {
  static forRoot(): ModuleWithProviders<SharedProjectsDesktopUiProjectsDataAccessModule> {
    return {
      ngModule: SharedProjectsDesktopUiProjectsDataAccessModule,
    };
  }
}
