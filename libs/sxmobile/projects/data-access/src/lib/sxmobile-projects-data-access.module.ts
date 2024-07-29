import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SxmobileProjectsEffects } from './+state/projects.effects';
import { SxmobileProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { initialState, projectsReducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, projectsReducer, { initialState }),
    EffectsModule.forFeature([SxmobileProjectsEffects]),
  ],
  providers: [SxmobileProjectsFacade],
})
export class SxmobileProjectsDataAccessModule {}
