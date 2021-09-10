import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import {  of, ReplaySubject, throwError } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import * as ProjectsActions from './projects.actions';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ProjectsConfig } from '@hcworkspace/hcui/projects/data-access';
import { ProjectsEffects } from './projects.effects';
import { ProjectsService } from '../services/projects.service';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: ProjectsEffects;
  let projectsServiceStub = {};

  const projectsConfig: ProjectsConfig = <any>{
    connectURI: 'https://projects.service'
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule],
      providers: [
        ProjectsEffects,
        { provide: ProjectsService, useFactory: () => projectsServiceStub },
        { provide: ProjectsConfig, useFactory: () => projectsConfig },
        provideMockActions(() => actions$),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
    });

    effects = <ProjectsEffects>TestBed.inject(ProjectsEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(ProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadUserProjects$', () => {
    it('should fetch all projects for the user, filter the results to match user\'s company, and dispatch loadUserProjectsSuccess', () => {
      const service = TestBed.inject(ProjectsService);
      const mockProject1 = { name: "Project 1", license: { accounts: [ { accountId: 'abc42' } ] } };
      const mockProject2 = { name: "Project 2", license: { accounts: [ { accountId: 'abc43' } ] } };
      service.getAllProjects = jasmine.createSpy('getAllProjects').and.returnValue(of([mockProject1, mockProject2]));
      let result;
      effects.loadUserProjects$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.loadUserProjects({accountId: 'abc42'}));

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadUserProjectsSuccess({projects: [mockProject1]}));
    });

    it('should dispatch loadUserProjectsError action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);
      const projectsData = [{name: "Project 1" }];
      service.getAllProjects = jasmine.createSpy('getAllProjects').and.returnValue(throwError("error"));
      let result;
      effects.loadUserProjects$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.loadUserProjects({accountId: 'abc42'}));

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadUserProjectsFailure({ errorMessage: 'error' }));
    });
  });

  describe('setCustomersConnectLicenseId$', () => {
    it(`should call getUsersConnectLicenses() method and dispatch setCustomersConnectLicenseIdSuccess action with the license Id that has an accountId
        equal to the customers current account id`, () => {
      const service = TestBed.inject(ProjectsService);
      const licenses = [
        {
          id: "564798",
          accounts: [
            {
              accountId: "ACC_248"
            }
          ]
        },
        {
          id: "123456",
          accounts: [
            {
              accountId: "ACC_123"
            }
          ]
        },
        {
          id: "65121",
          accounts: [
            {
              accountId: "ACC_789"
            }
          ]
        }
      ];
      service.getUsersConnectLicenses = jasmine.createSpy('getUsersConnectLicenses').and.returnValue(of(licenses));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({accountId: "ACC_123"}));

      //Assert
      expect(service.getUsersConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setCustomersConnectLicenseIdSuccess({licenseId: "123456"}));
    });

    it('should call getUsersConnectLicenses() method and dispatch setCustomersConnectLicenseIdFailure action if the accountId doesnt match any in the licenses list', () => {
      const service = TestBed.inject(ProjectsService);
      const licenses = [
        {
          id: "564798",
          accounts: [
            {
              accountId: "ACC_248"
            }
          ]
        },
        {
          id: "123456",
          accounts: [
            {
              accountId: "ACC_WRONG"
            }
          ]
        },
        {
          id: "65121",
          accounts: [
            {
              accountId: "ACC_789"
            }
          ]
        }
      ];
      service.getUsersConnectLicenses = jasmine.createSpy('getUsersConnectLicenses').and.returnValue(of(licenses));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({accountId: "ACC_123"}));

      //Assert
      expect(service.getUsersConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setCustomersConnectLicenseIdFailure({errorMessage: "Unable to find license Id" }));
    });

    it('should dispatch setCustomersConnectLicenseIdFailure action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);
      const projectsData = [{name: "Project 1" }];
      service.getUsersConnectLicenses = jasmine.createSpy('getUsersConnectLicenses').and.returnValue(throwError("failed"));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({accountId: "ACC_123"}));


      //Assert
      expect(service.getUsersConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setCustomersConnectLicenseIdFailure({errorMessage: "failed"}));
    });
  });

  describe('createProject$', () => {
    it('should call createProject() method and dispatch createProjectSuccess action with the created project when service responds', () => {
      const service = TestBed.inject(ProjectsService);
      const projectCreated = {id: "123456", name: "Project 1" };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));
      let result;
      effects.createProject$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.createProject(<any>{name: "Project 1" }));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectSuccess(<any>projectCreated));
    });

    it('should dispatch createProjectError action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);
      const projectsData = [{name: "Project 1" }];
      service.createProject = jasmine.createSpy('createProject').and.returnValue(throwError("error"));
      let result;
      effects.createProject$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.createProject(<any>{name: "Project 1" }));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectError());
    });
  });

  describe('editProject$', () => {
    it('should call editProject() method and dispatch editProjectSuccess action with the edited project when service responds', () => {
      const service = TestBed.inject(ProjectsService);
      const projectEdited = {id: "123456", name: "Project 1" };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectEdited));
      let result;
      effects.editProject$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.editProject(<any>{name: "Project 1" }));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
    });

    it('should dispatch editProjectError action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);
      const projectsData = [{name: "Project 1" }];
      service.editProject = jasmine.createSpy('editProject').and.returnValue(throwError("error"));
      let result;
      effects.editProject$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.editProject(<any>{name: "Project 1" }));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectError());
    });
  });

  describe('deleteProject$', () => {
    it('should call deleteProject() method and dispatch deleteProjectSuccess action with the deleted projects id when service responds', () => {
      const service = TestBed.inject(ProjectsService);
      service.deleteProject = jasmine.createSpy('deleteProject').and.returnValue(of(""));
      let result;
      effects.deleteProject$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.deleteProject("123456"));

      //Assert
      expect(service.deleteProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteProjectSuccess("123456"));
    });

    it('should dispatch deleteProjectError action when error is thrown from service ', () => {
      const service = TestBed.inject(ProjectsService);      
      service.deleteProject = jasmine.createSpy('deleteProject').and.returnValue(throwError("error"));
      let result;
      effects.deleteProject$.subscribe(action => result = action);

      //Act
      actions$.next(ProjectsActions.deleteProject("123456"));

      //Assert
      expect(service.deleteProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteProjectError());
    });
  });
});
