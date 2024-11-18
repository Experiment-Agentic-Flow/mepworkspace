import { HttpEventType, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import {
  AddressRequest,
  AddressResponse,
  FULL_ACCESS,
  NO_ACCESS,
  NO_PROJECT,
  ProjectResponse,
  SaveProjectConfig,
} from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, ReplaySubject, of, throwError } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ProjectsConfig } from '../config/projectsConfig';
import { ProfilesService } from '../services/profiles.service';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsEffects } from './projects.effects';
import { ProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let service: ProjectsService;
  let actions$: ReplaySubject<Action>;
  let projectsFacade: ProjectsFacade;
  let effects: ProjectsEffects;
  let projectsServiceStub = {};
  let profilesServiceStub = {};

  const projectsConfig = <ProjectsConfig>{
    connectURI: 'https://projects.service',
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ProjectsEffects,
        { provide: ProjectsService, useFactory: () => projectsServiceStub },
        { provide: ProfilesService, useFactory: () => profilesServiceStub },
        { provide: ProjectsConfig, useFactory: () => projectsConfig },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(ProjectsService);
    effects = TestBed.inject(ProjectsEffects);
  });

  describe('ngrxOnInitEffects', () => {
    it('should return an action of projectsEffectsInit type', () => {
      const result = effects.ngrxOnInitEffects();

      expect(result.type).toEqual(ProjectsActions.projectsEffectsInit.type);
    });
  });

  describe('loadProjects$', () => {
    const mockProject1 = { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] } };
    const mockProject2 = { id: 'proj2', name: 'Project 2', license: { accounts: [{ accountId: 'abc43' }] } };
    const mockProject3 = { id: 'proj3', name: 'Project 3', license: { accounts: [{ accountId: 'abc42' }] } };

    it('should fetch all projects for the user (regardless of company) and the users roles and map the user Roles into the projects list and dispatch loadProjectsSuccess', () => {
      const expectedResult = [
        { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: 'ADMIN' },
        { id: 'proj2', name: 'Project 2', license: { accounts: [{ accountId: 'abc43' }] }, currentUserRole: 'USER' },
        { id: 'proj3', name: 'Project 3', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: 'USER' },
      ];
      service.getAllProjects = jest
        .fn()
        .mockReturnValue(of([mockProject1, mockProject2, mockProject3] as ProjectResponse[]));
      service.getCurrentUserRoleForAllProjects = jest.fn().mockReturnValue(
        of([
          { id: 'proj1', role: 'ADMIN' },
          { id: 'proj2', role: 'USER' },
          { id: 'proj3', role: 'USER' },
        ])
      );
      let result;

      effects.loadProjects$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadProjects());

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(service.getCurrentUserRoleForAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsSuccess({ projects: expectedResult }));
    });

    it('should set the currentUserRole to undefined if role is not found for the project', () => {
      const expectedResult = [
        { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: 'ADMIN' },
        { id: 'proj2', name: 'Project 2', license: { accounts: [{ accountId: 'abc43' }] }, currentUserRole: 'USER' },
        { id: 'proj3', name: 'Project 3', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: undefined },
      ];
      service.getAllProjects = jest
        .fn()
        .mockReturnValue(of([mockProject1, mockProject2, mockProject3] as ProjectResponse[]));
      service.getCurrentUserRoleForAllProjects = jest.fn().mockReturnValue(
        of([
          { id: 'proj1', role: 'ADMIN' },
          { id: 'proj2', role: 'USER' },
        ])
      );
      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadProjects());

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(service.getCurrentUserRoleForAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsSuccess({ projects: expectedResult }));
    });

    it('should dispatch loadProjectsError action when error is thrown from getAllProjects on the service ', () => {
      service.getAllProjects = jest.fn().mockReturnValue(throwError('error'));
      service.getCurrentUserRoleForAllProjects = jest.fn().mockReturnValue(
        of([
          { id: 'proj1', role: 'ADMIN' },
          { id: 'proj2', role: 'USER' },
          { id: 'proj3', role: 'USER' },
        ])
      );

      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadProjects());

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(service.getCurrentUserRoleForAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsFailure({ errorMessage: 'error' }));
    });

    it('should dispatch loadProjectsError action when error is thrown from getCurrentUserRoleForAllProjects on the service ', () => {
      service.getAllProjects = jest
        .fn()
        .mockReturnValue(of([mockProject1, mockProject2, mockProject3] as ProjectResponse[]));
      service.getCurrentUserRoleForAllProjects = jest.fn().mockReturnValue(throwError('error'));

      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadProjects());

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(service.getCurrentUserRoleForAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsFailure({ errorMessage: 'error' }));
    });

    it('should dispatch loadProjectsError action when error is thrown from both service calls', () => {
      service.getAllProjects = jest.fn().mockReturnValue(throwError('error'));
      service.getCurrentUserRoleForAllProjects = jest.fn().mockReturnValue(throwError('error'));

      let result;
      effects.loadProjects$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadProjects());

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(service.getCurrentUserRoleForAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsFailure({ errorMessage: 'error' }));
    });
  });

  describe('setCustomersConnectLicenseId$', () => {
    it(`should call getUsersConnectLicenses() method and dispatch setCustomersConnectLicenseIdSuccess action with the license Id that has an accountId and sku
        equal to the customers current account id and product sku`, () => {
      const licenses = [
        {
          id: '564798',
          accounts: [
            {
              accountId: 'ACC_123',
            },
          ],
          sku: 'WRONG_SKU',
        },
        {
          id: '123456',
          accounts: [
            {
              accountId: 'ACC_123',
            },
          ],
          sku: 'TEST_SKU',
        },
        {
          id: '65121',
          accounts: [
            {
              accountId: 'ACC_789',
            },
          ],
          sku: 'TEST_SKU',
        },
      ];
      service.getConnectLicenses = jest.fn().mockReturnValue(of(licenses));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123', productSku: 'TEST_SKU' }));

      //Assert
      expect(service.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId: '123456' }));
    });

    it('should call getUsersConnectLicenses() method and dispatch setCustomersConnectLicenseIdFailure action if the accountId doesnt match any in the licenses list', () => {
      const licenses = [
        {
          id: '564798',
          accounts: [
            {
              accountId: 'ACC_248',
            },
          ],
        },
        {
          id: '123456',
          accounts: [
            {
              accountId: 'ACC_WRONG',
            },
          ],
        },
        {
          id: '65121',
          accounts: [
            {
              accountId: 'ACC_789',
            },
          ],
        },
      ];
      service.getConnectLicenses = jest.fn().mockReturnValue(of(licenses));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123', productSku: 'TEST-SKU' }));

      //Assert
      expect(service.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProjectsActions.setCustomersConnectLicenseIdFailure({ errorMessage: 'Unable to find license Id' })
      );
    });

    it('should dispatch setCustomersConnectLicenseIdFailure action when error is thrown from service ', () => {
      service.getConnectLicenses = jest.fn().mockReturnValue(throwError('failed'));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123', productSku: 'TEST-SKU' }));

      //Assert
      expect(service.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setCustomersConnectLicenseIdFailure({ errorMessage: 'failed' }));
    });
  });

  describe('createProject$', () => {
    it('should call createProject() method and dispatch createProjectSuccess action with the created project when service responds', () => {
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jest.fn().mockReturnValue(of(projectCreated));
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectSuccess(<any>projectCreated));
    });

    it('should call createProject() method and set currentUserRole to ADMIN', () => {
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jest.fn().mockReturnValue(of(projectCreated));
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1', currentUserRole: 'ADMIN' },
        usersToAdd: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(result.payload.currentUserRole).toEqual('ADMIN');
    });

    it('should call addUsersToProject on the service if the project has users and dispatch createProjectSuccess action with the created project when service responds', () => {
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jest.fn().mockReturnValue(of(projectCreated));
      service.addUsersToProject = jest.fn().mockReturnValue(of('user created'));
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.createProjectSuccess(<any>projectCreated));
    });

    it('should show a toast error for 5 seconds with the user if the user failed to be invited to the project and error to the console but still return project created success', () => {
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jest.fn().mockReturnValue(of(projectCreated));
      service.addUsersToProject = jest.fn().mockReturnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'projects.failedToInvitePeopleToProject') return 'Failed to invite people to project: ';
      });

      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[{ email: 'lumbergh@innitech.com', role: 'ADMIN' }],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectSuccess(<any>projectCreated));
      expect(toastService.error).toHaveBeenCalledWith(
        'Failed to invite people to project: lumbergh@innitech.com',
        '',
        5000
      );
    });

    it('should dispatch createProjectError action when error is thrown from service ', () => {
      service.createProject = jest.fn().mockReturnValue(throwError('error'));
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[{ email: 'lumbergh@innitech.com', role: 'ADMIN' }],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(service.createProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectError());
    });
  });

  describe('editProject$', () => {
    it('should call editProject() method and dispatch editProjectSuccess action with the edited project when service responds', () => {
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.editProject = jest.fn().mockReturnValue(of(projectCreated));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
        usersToRemove: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectCreated));
    });

    it('should set the currentUserRole after the service has returned the saved project ', () => {
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.editProject = jest.fn().mockReturnValue(of(projectCreated));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
        usersToRemove: <any>[],
        currentUserRole: 'TEST_ADMIN',
      };
      const expectedResult = { id: '123456', name: 'Project 1', currentUserRole: 'TEST_ADMIN' };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>expectedResult));
    });

    it('should call addUsersToProject on the service if the project has users to add and dispatch editProjectSuccess action with the edited project when service responds', () => {
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jest.fn().mockReturnValue(of(projectEdited));
      service.addUsersToProject = jest.fn().mockReturnValue(of({ id: 'asdf' }));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
    });

    it('should show a toast error message with failed user info if adding users failed AND return project edited success', () => {
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jest.fn().mockReturnValue(of(projectEdited));
      service.addUsersToProject = jest.fn().mockReturnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'projects.failedToInvitePeopleToProject') return 'Failed to invite people to project: ';
      });

      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[],
      };
      const expectedErrors = ['Failed to invite people to project: lumbergh@innitech.com, erlich@piedpiper.com'];

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
      expect(toastService.error).toHaveBeenCalledWith('', '', 5000, expectedErrors);
    });

    it('should show a toast error message with combined error messages with user info if adding users failed AND removing users failed AND return project edited success', () => {
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jest.fn().mockReturnValue(of(projectEdited));
      service.addUsersToProject = jest.fn().mockReturnValue(throwError('error'));
      service.removeUserFromProject = jest.fn().mockReturnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'projects.failedToInvitePeopleToProject') return 'Failed to invite people to project: ';
        else if (arg === 'projects.failedToRemovePeopleFromProject') return 'Failed to remove people from project: ';
      });

      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[{ email: 'snape@hogwarts.com', id: 'qwerty' }],
      };
      const expectedErrors = [
        'Failed to invite people to project: lumbergh@innitech.com, erlich@piedpiper.com',
        'Failed to remove people from project: snape@hogwarts.com',
      ];

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(service.removeUserFromProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
      expect(toastService.error).toHaveBeenCalledWith('', '', 5000, expectedErrors);
    });

    it('should dispatch editProjectError action when error is thrown from service and not make calls to add or remove users', () => {
      service.editProject = jest.fn().mockReturnValue(throwError('error'));
      service.addUsersToProject = jest.fn().mockReturnValue(of({ id: 'asdf' }));
      service.removeUserFromProject = jest.fn().mockReturnValue(of(null));

      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[{ email: 'lumbergh@innitech.com', role: 'ADMIN' }],
        usersToRemove: <any>[{ email: 'snape@hogwarts.com', id: 'qwerty' }],
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).not.toHaveBeenCalled();
      expect(service.removeUserFromProject).not.toHaveBeenCalled();
      expect(result).toEqual(ProjectsActions.editProjectError());
    });
  });

  describe('deleteProject$', () => {
    it('should call deleteProject() method and dispatch deleteProjectSuccess action with the deleted projects id when service responds', () => {
      service.deleteProject = jest.fn().mockReturnValue(of(''));
      let result;
      effects.deleteProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.deleteProject('123456'));

      //Assert
      expect(service.deleteProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteProjectSuccess('123456'));
    });

    it('should dispatch deleteProjectError action when error is thrown from service ', () => {
      service.deleteProject = jest.fn().mockReturnValue(throwError('error'));
      let result;
      effects.deleteProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.deleteProject('123456'));

      //Assert
      expect(service.deleteProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteProjectError());
    });
  });

  describe('loadUsersForProject$', () => {
    it('should call getUsersForProject() method and dispatch loadUsersForProjectSuccess action with the object from service response', () => {
      service.getUsersForProject = jest.fn().mockReturnValue(of(<any>[]));
      let result;
      effects.loadUsersForProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadUsersForProject({ projectId: '123456' }));

      //Assert
      expect(service.getUsersForProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadUsersForProjectSuccess({ users: <any>[] }));
    });

    it('should dispatch loadUsersForProjectFailure action when an error occurs on service side', () => {
      service.getUsersForProject = jest.fn().mockReturnValue(throwError('error'));
      let result;
      effects.loadUsersForProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadUsersForProject({ projectId: '123456' }));

      //Assert
      expect(service.getUsersForProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadUsersForProjectFailure({ errorMessage: 'error' }));
    });
  });

  describe('getProject$', () => {
    it('should get the project and dispatch a getProjectSucess action', () => {
      const mockProject1 = { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] } };

      service.getProject = jest.fn().mockReturnValue(of(mockProject1));

      let result;
      effects.getProject$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getProject('proj1'));

      expect(service.getProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.getProjectSuccess({ project: <any>mockProject1 }));
    });

    it('should dispatch getProjectFailure action when error is thrown', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const error = { error: { errorcode: '' } };

      service.getProject = jest.fn().mockReturnValue(throwError(error));

      let result;
      effects.getProject$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getProject('proj1'));

      expect(service.getProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.getProjectFailure({ errorMessage: error, projectId: 'proj1' }));
    });

    it('should dispatch setProjectWithoutAccess action when the error indicates that the user is not in project', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const error = { error: { errorcode: 'USER_NOT_IN_PROJECT' } };

      service.getProject = jest.fn().mockReturnValue(throwError(error));

      let result;
      effects.getProject$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getProject('proj1'));

      expect(service.getProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setProjectWithoutAccess('proj1'));
    });

    it('should dispatch handleDeletedProject when the error indicates that the project has been deleted in Connect', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const error = { error: { errorcode: 'PROJECT_DELETED' } };
      service.getProject = jest.fn().mockReturnValue(throwError(error));

      let result;
      effects.getProject$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getProject('proj1'));

      expect(service.getProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.handleDeletedProject('proj1'));
    });
  });

  describe('getFilesAndFolders$', () => {
    it('should get files and folders for current project', (done) => {
      projectsFacade.selectedProject$ = of(<ProjectResponse>{
        name: 'test-project',
        id: 'selected-project-id',
        access: FULL_ACCESS,
      });

      service.getFilesAndFolders = jest.fn().mockReturnValue(
        of({
          items: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        })
      );

      effects.getFilesAndFolders$.subscribe((result) => {
        expect(service.getFilesAndFolders).toHaveBeenCalledTimes(1);
        expect(result).toEqual(
          ProjectsActions.getFilesAndFoldersSuccess({
            filesAndFolders: [
              { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
              { id: 'file1-id', nm: 'file1', tp: 'FILE' },
            ],
          })
        );
        done();
      });

      actions$.next(ProjectsActions.getFilesAndFolders());
    });

    it('should not get files and folders if the user has no access to the project', () => {
      projectsFacade.selectedProject$ = of(<ProjectResponse>{
        name: 'test-project',
        id: 'selected-project-id',
        access: NO_ACCESS,
      });

      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getFilesAndFolders = jest.fn();

      let result;
      effects.getFilesAndFolders$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getFilesAndFolders());

      expect(service.getFilesAndFolders).not.toHaveBeenCalled();
      expect(result).toBeFalsy();
    });

    it('should not get files and folders if the project id is noproject', () => {
      projectsFacade.selectedProject$ = of(<ProjectResponse>{
        name: 'test-project',
        id: NO_PROJECT,
      });

      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getFilesAndFolders = jest.fn();

      let result;
      effects.getFilesAndFolders$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getFilesAndFolders());

      expect(service.getFilesAndFolders).not.toHaveBeenCalled();
      expect(result).toBeFalsy();
    });

    it('should not get files and folders if selected project id is unset', (done) => {
      const selectedProjectSubject = new BehaviorSubject<ProjectResponse>(undefined);

      projectsFacade.selectedProject$ = selectedProjectSubject;

      service.getFilesAndFolders = jest.fn().mockReturnValue(
        of({
          items: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        })
      );

      effects.getFilesAndFolders$.subscribe(() => {
        expect(service.getFilesAndFolders).toHaveBeenCalledWith('selected-project-id');
        done();
      });

      actions$.next(ProjectsActions.getFilesAndFolders());
      selectedProjectSubject.next(<ProjectResponse>{
        name: 'test-project',
        id: 'selected-project-id',
      });
    });

    it('should dispatch getFilesAndFoldersFailure action when error is thrown', (done) => {
      projectsFacade.selectedProject$ = of(<ProjectResponse>{
        name: 'test-project',
        id: 'selected-project-id',
        access: FULL_ACCESS,
      });

      service.getFilesAndFolders = jest.fn().mockReturnValue(throwError('error'));

      effects.getFilesAndFolders$.subscribe((result) => {
        expect(service.getFilesAndFolders).toHaveBeenCalledTimes(1);
        expect(result).toEqual(ProjectsActions.getFilesAndFoldersFailure({ error: 'error' }));
        done();
      });

      actions$.next(ProjectsActions.getFilesAndFolders());
    });
  });

  describe('createAddress$', () => {
    it('should create the address and dispatch the createAddressSuccess action when no projectId passed', () => {
      const response = {
        status: 201,
        statusText: 'Created',
        ok: true,
        type: HttpEventType.Response,
        body: {
          addressId: 'address-id',
        } as any,
      } as HttpResponse<string>;

      const service = TestBed.inject(ProfilesService);
      service.createAddress = jest.fn().mockReturnValue(of(response));

      let result;
      effects.createAddress$.subscribe((action) => (result = action));
      actions$.next(
        ProjectsActions.createAddress({
          createAddressRequest: {
            address: 'address',
            city: 'city',
            stateProvince: 'state-province',
            country: 'country',
            postalCode: 'postal-code',
          } as AddressRequest,
          projectId: 'testId',
        })
      );

      expect(service.createAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createAddressSuccess({ addressId: 'address-id' }));
    });
    it('should create the address and dispatch the createAddressSuccess action when projectId added', () => {
      const response = {
        status: 201,
        statusText: 'Created',
        ok: true,
        type: HttpEventType.Response,
        body: {
          addressId: 'address-id',
        } as any,
      } as HttpResponse<string>;

      const service = TestBed.inject(ProfilesService);
      service.createAddress = jest.fn().mockReturnValue(of(response));

      let result;
      effects.createAddress$.subscribe((action) => (result = action));
      actions$.next(
        ProjectsActions.createAddress({
          createAddressRequest: {
            address: 'address',
            city: 'city',
            stateProvince: 'state-province',
            country: 'country',
            postalCode: 'postal-code',
          } as AddressRequest,
          projectId: 'testId',
        })
      );

      expect(service.createAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createAddressSuccess({ addressId: 'address-id' }));
    });
    it('should dispatch createAddressError action when error is thrown', () => {
      const service = TestBed.inject(ProfilesService);
      service.createAddress = jest.fn().mockReturnValue(throwError('error'));

      let result;
      effects.createAddress$.subscribe((action) => (result = action));
      actions$.next(
        ProjectsActions.createAddress({
          createAddressRequest: {
            address: 'address',
            city: 'city',
            stateProvince: 'state-province',
            country: 'country',
            postalCode: 'postal-code',
          } as AddressRequest,
          projectId: 'testId',
        })
      );

      expect(service.createAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadAddress$', () => {
    it('should load the address and dispatch the loadAddressSucess action', () => {
      const mockAddress = {
        address: {
          uuid: 'uuid',
          address1: 'address',
          address2: 'addressLine2',
          city: 'city',
          country: 'country',
          postalCode: 'postalCode',
          stateProvince: 'state',
        },
      } as AddressResponse;
      const service = TestBed.inject(ProfilesService);
      service.getAddressByUuid = jest.fn().mockReturnValue(of(mockAddress));

      let result;
      effects.getAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.loadAddress({ addressId: 'uuid' }));

      expect(service.getAddressByUuid).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadAddressSuccess({ addressResponse: mockAddress }));
    });

    it('should dispatch loadAddressError action when error is thrown', () => {
      const service = TestBed.inject(ProfilesService);
      service.getAddressByUuid = jest.fn().mockReturnValue(throwError('error'));

      let result;
      effects.getAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.loadAddress({ addressId: 'uuid' }));

      expect(service.getAddressByUuid).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('updateAddress$', () => {
    it('should update the address and dispatch the updateAddressSuccess action', () => {
      const mockAddress = {
        address1: 'address1',
        address2: 'address2',
        city: 'city',
        country: 'country',
        postalCode: 'postalCode',
        state: 'state',
        stateProvince: 'state-province',
      } as AddressRequest;

      const response = {
        status: 200,
        statusText: 'OK',
        ok: true,
        type: HttpEventType.Response,
        body: {
          uuid: 'address-id',
        } as any,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.updateAddress = jest.fn().mockReturnValue(of(response));

      let result;
      effects.updateAddress$.subscribe((action) => (result = action));
      actions$.next(
        ProjectsActions.updateAddress({ uuid: 'address-id', updateAddressRequest: mockAddress, projectId: 'testId' })
      );

      expect(service.updateAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.updateAddressSuccess({ addressId: 'address-id' }));
    });

    it('should dispatch updateAddressError action when status code is not 200', () => {
      const response = {
        status: 400,
        statusText: 'Bad Request',
        ok: false,
        type: HttpEventType.Response,
        body: {
          error: 'error',
        } as any,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.updateAddress = jest.fn().mockReturnValue(of(response));

      let result;
      effects.updateAddress$.subscribe((action) => (result = action));
      actions$.next(
        ProjectsActions.updateAddress({ uuid: 'address-id', updateAddressRequest: undefined, projectId: 'testId' })
      );

      expect(service.updateAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.updateAddressFailure({ errorMessage: { error: 'error' } }));
    });

    it('should dispatch updateAddressError action when error is thrown', () => {
      const service = TestBed.inject(ProfilesService);
      service.updateAddress = jest.fn().mockReturnValue(throwError('error'));

      let result;
      effects.updateAddress$.subscribe((action) => (result = action));
      actions$.next(
        ProjectsActions.updateAddress({ uuid: 'uuid', updateAddressRequest: undefined, projectId: 'testId' })
      );

      expect(service.updateAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.updateAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('updateAddressSuccess$', () => {
    it('should dispatch loadAddress action when address was successfully updated', () => {
      let result;
      effects.updateAddressSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.updateAddressSuccess({ addressId: 'address-id' }));

      expect(result).toEqual(ProjectsActions.loadAddress({ addressId: 'address-id' }));
    });
  });

  describe('createAddressSuccess$', () => {
    it('should dispatch loadAddress action when address was successfully created', () => {
      let result;
      effects.createAddressSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.createAddressSuccess({ addressId: 'address-id' }));

      expect(result).toEqual(ProjectsActions.loadAddress({ addressId: 'address-id' }));
    });
  });

  describe('deleteAddress$', () => {
    it('should delete the address and dispatch the deleteAddressSucess action', () => {
      const response = {
        status: 202,
        statusText: 'Accepted',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.deleteAddress = jest.fn().mockReturnValue(of(response));

      let result;
      effects.deleteAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteAddress({ uuid: 'uuid' }));

      expect(service.deleteAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteAddressSuccess({ uuid: 'uuid' }));
    });

    it('should dispatch deleteAddressError action when status code is not 202', () => {
      const response = {
        status: 400,
        statusText: 'Bad Request',
        ok: false,
        type: HttpEventType.Response,
        body: {
          error: 'error',
        } as any,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.deleteAddress = jest.fn().mockReturnValue(of(response));

      let result;
      effects.deleteAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteAddress({ uuid: 'address-id' }));

      expect(service.deleteAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteAddressFailure({ errorMessage: { error: 'error' } }));
    });

    it('should dispatch deleteAddressError action when error is thrown', () => {
      const service = TestBed.inject(ProfilesService);
      service.deleteAddress = jest.fn().mockReturnValue(throwError('error'));

      let result;
      effects.deleteAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteAddress({ uuid: 'uuid' }));

      expect(service.deleteAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteAddressFailure({ errorMessage: 'error' }));
    });
  });
});
