import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { ProjectsEffects } from './projects.effects';
import {
  LoadProjects,
  ProjectsLoaded,
  ProjectsLoadError,
  GotProjectDetails,
  GetProjectDetails,
  GetFolderItems,
  GotFolderItems,
  LoadProjectTypes,
  ProjectTypesLoadError,
  ProjectTypesLoaded,
  UpdateItemDescription,
  ItemDescriptionUpdated,
  UpdateItemDescriptionError,
  CreateProject,
  ProjectCreated,
  CreateProjectError,
  UpdateProject,
  ProjectUpdated,
  ProjectUpdateError,
  GetProjectDetailsError,
  LoadConnectLicenses,
  ConnectLicensesLoaded,
} from './projects.actions';
import { HttpClientModule } from '@angular/common/http';
import { ProjectService } from '../services/project.service';
import { ProjectTypeService } from '../services/project-type.service';
import { ProjectDto, UpdateItemDesc } from '../models/dto/project';
import { ProjectConfig } from '../config/project.config';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { RouterTestingModule } from '@angular/router/testing';
import { hot, cold } from 'jasmine-marbles';

describe('ProjectsEffects', () => {
  let actions: Observable<any>;
  let effects: ProjectsEffects;

  beforeEach(() => {
    const serviceStub: ProjectService = <any>{
      getAllProjects() {
        return of([]);
      },
      getDetails() {
        return of([]);
      },
      getFolderItems() {
        return of([]);
      },
      updateItemDesc() {
        return of([]);
      },
      renameItem() {
        return of([]);
      },
      createFolder() {
        return of([]);
      },
      create: (formData: FormData) => {},
      update: (id: string, patch: JsonPatch) => {},
      getConnectLicenses() {
        return of([]);
      },
    };

    const projectTypeServiceStub: ProjectTypeService = <any>{
      getAllProjectTypes() {
        return of([]);
      },
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        RouterTestingModule,
      ],
      providers: [
        ProjectsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: ProjectService, useFactory: () => serviceStub },
        { provide: ProjectTypeService, useFactory: () => projectTypeServiceStub },
        { provide: ProjectConfig, useValue: { projectURI: 'http://localhost:2016/projects' } },
      ],
    });

    effects = TestBed.inject(ProjectsEffects);
  });

  describe('loadProjects$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadProjects() });
      expect(effects.loadProjects$).toBeObservable(hot('-a-|', { a: new ProjectsLoaded([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(ProjectService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getAllProjects').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LoadProjects() });
      expect(effects.loadProjects$).toBeObservable(hot('-a-|', { a: new ProjectsLoadError({ error: 'Error' }) }));
    });
  });

  describe('loadProjectTypes$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadProjectTypes() });
      expect(effects.loadProjectTypes$).toBeObservable(hot('-a-|', { a: new ProjectTypesLoaded([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(ProjectTypeService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getAllProjectTypes').and.returnValue(response as any);

      actions = hot('-a-|', { a: new LoadProjectTypes() });
      expect(effects.loadProjectTypes$).toBeObservable(
        hot('-a-|', { a: new ProjectTypesLoadError({ error: 'Error' }) })
      );
    });
  });

  describe('loadConnectLicenses$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadConnectLicenses() });
      expect(effects.loadConnectLicenses$).toBeObservable(hot('-a-|', { a: new ConnectLicensesLoaded([]) }));
    });
  });

  describe('getProjectDetails$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new GetProjectDetails('1') });
      expect(effects.getProjectDetails$).toBeObservable(hot('-a-|', { a: new GotProjectDetails([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(ProjectService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getDetails').and.returnValue(response as any);

      actions = hot('-a-|', { a: new GetProjectDetails('1') });
      expect(effects.getProjectDetails$).toBeObservable(
        hot('-a-|', { a: new GetProjectDetailsError({ error: 'Error' }) })
      );
    });
  });

  describe('getFolderItems$', () => {
    it('should work', () => {
      const payload = [] as any;
      actions = hot('-a-|', { a: new GetFolderItems('1', '2') });
      expect(effects.getFolderItems$).toBeObservable(hot('-a-|', { a: new GotFolderItems(payload) }));
    });
  });

  describe('getUpdatedItem$', () => {
    it('should work', () => {
      const payload = new UpdateItemDesc();
      actions = hot('-a-|', { a: new UpdateItemDescription(payload) });
      expect(effects.getUpdatedItem$).toBeObservable(hot('-a-|', { a: new ItemDescriptionUpdated([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(ProjectService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'updateItemDesc').and.returnValue(response as any);

      actions = hot('-a-|', { a: new UpdateItemDescription(new UpdateItemDesc()) });
      expect(effects.getUpdatedItem$).toBeObservable(
        hot('-a-|', { a: new UpdateItemDescriptionError({ error: 'Error' }) })
      );
    });
  });

  describe('createProject$', () => {
    it('should work', () => {
      const payload = new FormData();
      payload.append('name', 'project1');
      payload.append('startDate', new Date().toString());
      payload.append('duration', '12');
      payload.append('units', 'sqft');

      actions = hot('-a-|', { a: new CreateProject(payload) });
      const serviceStub = TestBed.inject(ProjectService);
      spyOn(serviceStub, 'create').and.returnValue(of(new ProjectDto()) as any);
      expect(effects.createProject$).toBeObservable(hot('-a-|', { a: new ProjectCreated(new ProjectDto()) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(ProjectService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'create').and.returnValue(response as any);

      actions = hot('-a-|', { a: new CreateProject(new FormData()) });
      expect(effects.createProject$).toBeObservable(hot('-a-|', { a: new CreateProjectError({ error: 'Error' }) }));
    });
  });

  describe('updateProject$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new UpdateProject('1', new JsonPatch()) });
      const serviceStub = TestBed.inject(ProjectService);
      spyOn(serviceStub, 'update').and.returnValue(of(new ProjectDto()) as any);

      expect(effects.updateProject$).toBeObservable(hot('-a-|', { a: new ProjectUpdated(new ProjectDto()) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(ProjectService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'update').and.returnValue(response as any);

      actions = hot('-a-|', { a: new UpdateProject('1', new JsonPatch()) });
      expect(effects.updateProject$).toBeObservable(hot('-a-|', { a: new ProjectUpdateError({ error: 'Error' }) }));
    });
  });
});
