import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { ProjectsEffects } from './projects.effects';
import { ProjectsFacade } from './projects.facade';

import {
  ClearProject,
  CreateProject,
  GetProjectDetails,
  LoadConnectLicenses,
  LoadProjectTypes,
  ProjectsLoaded,
  SelectProject,
  UpdateProject,
} from './projects.actions';
import { initialProjectsState, projectsReducer, ECUI_PROJECTS_FEATURE_KEY } from './projects.reducer';
import { ProjectsState } from './projects-state.interface';
import { Entity } from './entity.interface';
import { ProjectService } from '../services/project.service';
import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProjectConfig } from '../config/project.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UpdateItemDesc } from '../models/dto/project';
import { RouterTestingModule } from '@angular/router/testing';
const config: ProjectConfig = <any>{ costLibraryURI: 'https://dev-projectTest' };

interface TestSchema {
  projects: ProjectsState;
}

describe('ProjectsFacade', () => {
  let facade: ProjectsFacade;
  let store: Store<TestSchema>;
  let createProjects;

  beforeEach(() => {
    createProjects = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`,
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(ECUI_PROJECTS_FEATURE_KEY, projectsReducer, { initialState: initialProjectsState }),
          EffectsModule.forFeature([ProjectsEffects]),
          HttpClientTestingModule,
        ],
        providers: [ProjectsFacade, Store, ProjectService, { provide: ProjectConfig, useValue: config }],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ProjectsFacade);
    });

    describe('loadAll', () => {
      /**
       * The initially generated facade::loadAll() returns empty array
       */
      it('loadAll() should return empty list', async () => {
        let list = await firstValueFrom(facade.allProjects$);
        let isLoaded = await firstValueFrom(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await firstValueFrom(facade.allProjects$);
        isLoaded = await firstValueFrom(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);
      });
    });

    describe('allProjects$', () => {
      /**
       * Use `ProjectsLoaded` to manually submit list for state management
       */
      it('allProjects$ should return the loaded list; and loaded flag == true', async () => {
        let list = await firstValueFrom(facade.allProjects$);
        let isLoaded = await firstValueFrom(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new ProjectsLoaded([createProjects('AAA'), createProjects('BBB')]));

        list = await firstValueFrom(facade.allProjects$);
        isLoaded = await firstValueFrom(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);
      });
    });

    describe('loadAllProjectTypes', () => {
      it('loadAllProjectTypes should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

        facade.loadAllProjectTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadProjectTypes());
      });
    });

    describe('loadConnectLicenses', () => {
      it('loadConnectLicenses should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

        facade.loadConnectLicenses();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadConnectLicenses());
      });
    });

    describe('createProject', () => {
      it('createProject should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
        const form = new FormData();

        facade.createProject(form);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateProject(form));
      });
    });

    describe('clearProject', () => {
      it('clearProject should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

        facade.clearProject();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearProject());
      });
    });

    describe('updateProject', () => {
      it('updateProject should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
        const json = new JsonPatch();

        facade.updateProject('1', json);
        expect(dispatchSpy).toHaveBeenCalledWith(new UpdateProject('1', json));
      });
    });

    describe('selectProject', () => {
      it('selectProject should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

        facade.selectProject('1');
        expect(dispatchSpy).toHaveBeenCalledWith(new SelectProject('1'));
      });
    });

    describe('projectDetails', () => {
      it('projectDetails should dispatch appropriate action', () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

        facade.projectDetails('1');
        expect(dispatchSpy).toHaveBeenCalledWith(new GetProjectDetails('1'));
      });
    });
  });
});
