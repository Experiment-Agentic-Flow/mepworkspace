import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { SharedProjectsDataAccessModule } from '@hcworkspace/shared/projects/data-access';
import { SharedProjectsModelModule } from '@hcworkspace/shared/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SxuiProjectsEffects } from './+state/projects.effects';
import { SxuiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { SxuiInitialState, reducer } from './+state/projects.reducer';
import { BomConfig } from './config/bomConfig';


@NgModule({
  imports: [
    CommonModule,
    SharedProjectsModelModule,
    SharedProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: SxuiInitialState }),
    EffectsModule.forFeature([SxuiProjectsEffects]),
  ],
  providers: [SxuiProjectsFacade],
  exports: [SharedProjectsModelModule, SharedProjectsDataAccessModule],
})
export class SxuiProcurementProjectsDataAccessModule {
  static forRoot(config: BomConfig): ModuleWithProviders<SxuiProcurementProjectsDataAccessModule> {
    return {
      ngModule: SxuiProcurementProjectsDataAccessModule,
      providers: [{ provide: BomConfig, useValue: config }],
    };
  }
}
