import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';

import * as SupplyActions from './project.actions';
import { ProjectEffects } from './project.effects';
import { ProjectFacade } from './project.facade';
import { Project } from '../models/project.models';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { PROJECT_FEATURE_KEY, ProjectState, initialProjectState, projectReducer } from './project.reducer';
import * as ProjectSelectors from './project.selectors';
import { ControlPanelDataAccessConfig } from '../config/controlpanel.config';

interface TestSchema {
  supply: ProjectState;
}

describe('ProjectFacade', () => {
  let facade: ProjectFacade;
  let store: Store<TestSchema>;
  const createProjectEntity = (id: string, name = '', prjid = ''): Project => ({
    id: prjid,
    name: name || `name-${id}`,
    components: {},
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(PROJECT_FEATURE_KEY, projectReducer),
          EffectsModule.forFeature([ProjectEffects]),
          HttpClientModule,
        ],
        providers: [ProjectFacade, ControlPanelDataAccessConfig],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ProjectFacade);
    });

    it('isloaded$ should have false as initial value', async () => {
      let isLoaded = await readFirst(facade.isLoaded$);
      expect(isLoaded).toBe(false);
    });
  });
});
