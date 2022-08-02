import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ProjectsEffects } from './projects.effects';
import { ProjectsFacade } from './projects.facade';

import {
  ClearProject,
  CreateProject,
  GetFolderItems,
  GetProjectDetails,
  LoadConnectLicenses,
  LoadProjectTypes,
  ProjectsLoaded,
  SelectProject,
  UpdateItemDescription,
  UpdateProject
} from './projects.actions';
import { ProjectsState, Entity, initialProjectsState, projectsReducer } from './projects.reducer';
import { ProjectService } from '../services/project.service';
import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProjectConfig } from '../config/project.config';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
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
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('projects', projectsReducer, { initialState: initialProjectsState }),
          EffectsModule.forFeature([ProjectsEffects]),
          HttpClientTestingModule
        ],
        providers: [ProjectsFacade, Store, ProjectService, { provide: ProjectConfig, useValue: config }]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ProjectsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list', async done => {
      try {
        let list = await readFirst(facade.allProjects$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allProjects$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `ProjectsLoaded` to manually submit list for state management
     */
    it('allProjects$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allProjects$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new ProjectsLoaded([createProjects('AAA'), createProjects('BBB')]));

        list = await readFirst(facade.allProjects$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('loadAllProjectTypes should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadAllProjectTypes();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadProjectTypes());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('loadConnectLicenses should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.loadConnectLicenses();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadConnectLicenses());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('createProject should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const form = new FormData();

        facade.createProject(form);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateProject(form));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('clearProject should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearProject();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearProject());
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('updateProject should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const json = new JsonPatch();

        facade.updateProject('1', json);
        expect(dispatchSpy).toHaveBeenCalledWith(new UpdateProject('1', json));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('selectProject should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.selectProject('1');
        expect(dispatchSpy).toHaveBeenCalledWith(new SelectProject('1'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('projectDetails should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.projectDetails('1');
        expect(dispatchSpy).toHaveBeenCalledWith(new GetProjectDetails('1'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('getFolderItems should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.getFolderItems('1', 'Item1');
        expect(dispatchSpy).toHaveBeenCalledWith(new GetFolderItems('1', 'Item1'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('updateItem should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const item = new UpdateItemDesc();

        facade.updateItem(item);
        expect(dispatchSpy).toHaveBeenCalledWith(new UpdateItemDescription(item));
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
