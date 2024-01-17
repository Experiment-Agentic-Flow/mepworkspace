import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SxuiProjectsEffects } from './+state/projects.effects';
import { SxuiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { initialState, reducer } from './+state/projects.reducer';
import { JobContentsConfig } from './config/job-contents.config';
import { HubConnectionBuilder } from '@microsoft/signalr';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState }),
    EffectsModule.forFeature([SxuiProjectsEffects]),
  ],
  providers: [SxuiProjectsFacade, HubConnectionBuilder],
  exports: [SharedPlatformProjectsModelModule, SharedPlatformProjectsDataAccessModule],
})
export class SxuiProcurementProjectsDataAccessModule {
  static forRoot(jobContentsConfig: JobContentsConfig): ModuleWithProviders<SxuiProcurementProjectsDataAccessModule> {
    return {
      ngModule: SxuiProcurementProjectsDataAccessModule,
      providers: [{provide: JobContentsConfig, useValue: jobContentsConfig}],
    };
  }
}
