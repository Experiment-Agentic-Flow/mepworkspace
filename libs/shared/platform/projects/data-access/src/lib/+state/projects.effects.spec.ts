import { HttpEventType, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AddressRequest, AddressResponse, SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ProjectsConfig } from '../config/projectsConfig';
import { ProfilesService } from '../services/profiles.service';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsEffects } from './projects.effects';
import { ProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let projectsFacade: ProjectsFacade;
  let effects: ProjectsEffects;
  let projectsServiceStub = {};
  let profilesServiceStub = {};

  const projectsConfig: ProjectsConfig = <any>{
    connectURI: 'https://projects.service',
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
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
  });

  describe('ngrxOnInitEffects', () => {
    it('should return an action of projectsEffectsInit type', () => {
      effects = TestBed.inject(ProjectsEffects);
      const result = effects.ngrxOnInitEffects();

      expect(result.type).toEqual(ProjectsActions.projectsEffectsInit.type);
    });
  });

  describe('loadProjects$', () => {
    const mockProject1 = { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] } };
    const mockProject2 = { id: 'proj2', name: 'Project 2', license: { accounts: [{ accountId: 'abc43' }] } };
    const mockProject3 = { id: 'proj3', name: 'Project 3', license: { accounts: [{ accountId: 'abc42' }] } };

    it('should fetch all projects for the user (regardless of company) and the users roles and map the user Roles into the projects list and dispatch loadProjectsSuccess', () => {
      const service = TestBed.inject(ProjectsService);

      const expectedResult = [
        { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: 'ADMIN' },
        { id: 'proj2', name: 'Project 2', license: { accounts: [{ accountId: 'abc43' }] }, currentUserRole: 'USER' },
        { id: 'proj3', name: 'Project 3', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: 'USER' },
      ];
      service.getAllProjects = jasmine
        .createSpy('getAllProjects')
        .and.returnValue(of([mockProject1, mockProject2, mockProject3]));
      service.getCurrentUserRoleForAllProjects = jasmine.createSpy('getCurrentUserRoleForAllProjects').and.returnValue(
        of([
          { id: 'proj1', role: 'ADMIN' },
          { id: 'proj2', role: 'USER' },
          { id: 'proj3', role: 'USER' },
        ])
      );
      let result;

      effects = TestBed.inject(ProjectsEffects);
      effects.loadProjects$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadProjects());

      //Assert
      expect(service.getAllProjects).toHaveBeenCalledTimes(1);
      expect(service.getCurrentUserRoleForAllProjects).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadProjectsSuccess({ projects: expectedResult }));
    });

    it('should set the currentUserRole to undefined if role is not found for the project', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);

      const expectedResult = [
        { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: 'ADMIN' },
        { id: 'proj2', name: 'Project 2', license: { accounts: [{ accountId: 'abc43' }] }, currentUserRole: 'USER' },
        { id: 'proj3', name: 'Project 3', license: { accounts: [{ accountId: 'abc42' }] }, currentUserRole: undefined },
      ];
      service.getAllProjects = jasmine
        .createSpy('getAllProjects')
        .and.returnValue(of([mockProject1, mockProject2, mockProject3]));
      service.getCurrentUserRoleForAllProjects = jasmine.createSpy('getCurrentUserRoleForAllProjects').and.returnValue(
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getAllProjects = jasmine.createSpy('getAllProjects').and.returnValue(throwError('error'));
      service.getCurrentUserRoleForAllProjects = jasmine.createSpy('getCurrentUserRoleForAllProjects').and.returnValue(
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getAllProjects = jasmine
        .createSpy('getAllProjects')
        .and.returnValue(of([mockProject1, mockProject2, mockProject3]));
      service.getCurrentUserRoleForAllProjects = jasmine
        .createSpy('getCurrentUserRoleForAllProjects')
        .and.returnValue(throwError('error'));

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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getAllProjects = jasmine.createSpy('getAllProjects').and.returnValue(throwError('error'));
      service.getCurrentUserRoleForAllProjects = jasmine
        .createSpy('getCurrentUserRoleForAllProjects')
        .and.returnValue(throwError('error'));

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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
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
      service.getConnectLicenses = jasmine.createSpy('getUsersConnectLicenses').and.returnValue(of(licenses));
      let result;
      effects.setCustomersConnectLicenseId$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123', productSku: 'TEST_SKU' }));

      //Assert
      expect(service.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId: '123456' }));
    });

    it('should call getUsersConnectLicenses() method and dispatch setCustomersConnectLicenseIdFailure action if the accountId doesnt match any in the licenses list', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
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
      service.getConnectLicenses = jasmine.createSpy('getUsersConnectLicenses').and.returnValue(of(licenses));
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getConnectLicenses = jasmine.createSpy('getUsersConnectLicenses').and.returnValue(throwError('failed'));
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(of('user created'));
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('projects.failedToInvitePeopleToProject')
        .and.returnValue('Failed to invite people to project: ');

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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.createProject = jasmine.createSpy('createProject').and.returnValue(throwError('error'));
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
    it('should call editProject() method and dispatch editProjectSuccess action with the edited project when service responds and selected projects not need to reset', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectCreated));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
        usersToRemove: <any>[],
        resetProject: false,
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectCreated));
    });

    it('should call editProject() method and dispatch editProjectSuccessWithReset action with the edited project when service responds', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectCreated));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
        usersToRemove: <any>[],
        resetProject: true,
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccessWithReset(<any>projectCreated));
    });

    it('should set the currentUserRole after the service has returned the saved project ', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectCreated));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
        usersToRemove: <any>[],
        currentUserRole: 'TEST_ADMIN',
        resetProject: true,
      };
      const expectedResult = { id: '123456', name: 'Project 1', currentUserRole: 'TEST_ADMIN' };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccessWithReset(<any>expectedResult));
    });

    it('should call addUsersToProject on the service if the project has users to add and dispatch editProjectSuccess action with the edited project when service responds', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectEdited));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(of({ id: 'asdf' }));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[],
        resetProject: false,
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
    });

    it('should call addUsersToProject on the service if the project has users to add and dispatch editProjectSuccessWithReset action with the edited project when service responds and is set to reset selected project', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectEdited));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(of({ id: 'asdf' }));
      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[],
        resetProject: true,
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccessWithReset(<any>projectEdited));
    });

    it('should show a toast error message with failed user info if adding users failed AND return project edited success', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectEdited));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('projects.failedToInvitePeopleToProject')
        .and.returnValue('Failed to invite people to project: ');

      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[],
        resetProject: true,
      };
      const expectedErrors = ['Failed to invite people to project: lumbergh@innitech.com, erlich@piedpiper.com'];

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccessWithReset(<any>projectEdited));
      expect(toastService.error).toHaveBeenCalledWith('', '', 5000, expectedErrors);
    });

    it('should show a toast error message with combined error messages with user info if adding users failed AND removing users failed AND return project edited success', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      const projectEdited = { id: '123456', name: 'Project 1' };
      service.editProject = jasmine.createSpy('editProject').and.returnValue(of(projectEdited));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(throwError('error'));
      service.removeUserFromProject = jasmine.createSpy('addUsersToProject').and.returnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('projects.failedToInvitePeopleToProject')
        .and.returnValue('Failed to invite people to project: ')
        .withArgs('projects.failedToRemovePeopleFromProject')
        .and.returnValue('Failed to remove people from project: ');

      let result;
      effects.editProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[
          { email: 'lumbergh@innitech.com', role: 'ADMIN' },
          { email: 'erlich@piedpiper.com', role: 'ADMIN' },
        ],
        usersToRemove: <any>[{ email: 'snape@hogwarts.com', id: 'qwerty' }],
        resetProject: true,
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
      expect(result).toEqual(ProjectsActions.editProjectSuccessWithReset(<any>projectEdited));
      expect(toastService.error).toHaveBeenCalledWith('', '', 5000, expectedErrors);
    });

    it('should dispatch editProjectError action when error is thrown from service and not make calls to add or remove users', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.editProject = jasmine.createSpy('editProject').and.returnValue(throwError('error'));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(of({ id: 'asdf' }));
      service.removeUserFromProject = jasmine.createSpy('addUsersToProject').and.returnValue(of(null));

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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.deleteProject = jasmine.createSpy('deleteProject').and.returnValue(of(''));
      let result;
      effects.deleteProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.deleteProject('123456'));

      //Assert
      expect(service.deleteProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteProjectSuccess('123456'));
    });

    it('should dispatch deleteProjectError action when error is thrown from service ', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.deleteProject = jasmine.createSpy('deleteProject').and.returnValue(throwError('error'));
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
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getUsersForProject = jasmine.createSpy('getUsersForProject').and.returnValue(of(<any>[]));
      let result;
      effects.loadUsersForProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadUsersForProject({ projectId: '123456' }));

      //Assert
      expect(service.getUsersForProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadUsersForProjectSuccess({ users: <any>[] }));
    });

    it('should dispatch loadUsersForProjectFailure action when an error occurs on service side', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getUsersForProject = jasmine.createSpy('getUsersForProject').and.returnValue(throwError('error'));
      let result;
      effects.loadUsersForProject$.subscribe((action) => (result = action));

      //Act
      actions$.next(ProjectsActions.loadUsersForProject({ projectId: '123456' }));

      //Assert
      expect(service.getUsersForProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadUsersForProjectFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadProject$', () => {
    it('should get the project and dispatch a getProjectSucess action', () => {
      effects = TestBed.inject(ProjectsEffects);
      const mockProject1 = { id: 'proj1', name: 'Project 1', license: { accounts: [{ accountId: 'abc42' }] } };
      const service = TestBed.inject(ProjectsService);
      service.getProject = jasmine.createSpy('getProject').and.returnValue(of(mockProject1));

      let result;
      effects.getProject$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getProject('proj1'));

      expect(service.getProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.getProjectSuccess({ project: <any>mockProject1 }));
    });

    it('should dispatch loadProjectsError action when error is thrown', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProjectsService);
      service.getProject = jasmine.createSpy('getProject').and.returnValue(throwError('error'));

      let result;
      effects.getProject$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.getProject('proj1'));

      expect(service.getProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.getProjectFailure({ errorMessage: 'error' }));
    });
  });

  describe('requestAccess', () => {
    it('should use projects service and toastService to send the request and report on successful action', () => {
      effects = TestBed.inject(ProjectsEffects);

      const response = of({
        status: 201,
        statusText: 'Created',
        ok: true,
        type: HttpEventType.Response,
        body: {} as any,
      } as HttpResponse<Object>);

      const projectService = TestBed.inject(ProjectsService);
      const toastService = TestBed.inject(ToastService);
      projectService.requestAccess = jasmine.createSpy('requestAccess').and.returnValue(response);
      toastService.success = jasmine.createSpy('success');

      let result;
      effects.requestAccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.requestAccess('projectId'));

      expect(projectService.requestAccess).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledOnceWith('projects.requestSent', '', 5000);
    });

    it('should use projects service and toastService to send the request and report on failed action', () => {
      effects = TestBed.inject(ProjectsEffects);

      const projectService = TestBed.inject(ProjectsService);
      const toastService = TestBed.inject(ToastService);
      projectService.requestAccess = jasmine.createSpy('requestAccess').and.returnValue((throwError(() => 'error')));;
      spyOn(toastService, 'error');

      let result;
      effects.requestAccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.requestAccess('projectId'));

      expect(projectService.requestAccess).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledOnceWith('projects.failedToSendRequestForAccess', '', 5000);
    });
  });

  describe('getFilesAndFolders$', () => {
    it('should get files and folders for current project', (done) => {
      projectsFacade.selectedProjectId$ = of('selected-project-id');
      const service = TestBed.inject(ProjectsService);
      service.getFilesAndFolders = jasmine.createSpy('getFilesAndFolders').and.returnValue(
        of({
          items: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        })
      );

      effects = TestBed.inject(ProjectsEffects);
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

    it('should not get files and folders if selected project id is unset', (done) => {
      const selectedProjectIdSubject = new BehaviorSubject<string>(undefined);

      projectsFacade.selectedProjectId$ = selectedProjectIdSubject;
      const service = TestBed.inject(ProjectsService);
      service.getFilesAndFolders = jasmine.createSpy('getFilesAndFolders').and.returnValue(
        of({
          items: [
            { id: 'folder1-id', nm: 'folder1', tp: 'FOLDER' },
            { id: 'file1-id', nm: 'file1', tp: 'FILE' },
          ] as FSObject[],
        })
      );

      effects = TestBed.inject(ProjectsEffects);
      effects.getFilesAndFolders$.subscribe(() => {
        expect(service.getFilesAndFolders).toHaveBeenCalledOnceWith('selected-project-id');
        done();
      });

      actions$.next(ProjectsActions.getFilesAndFolders());
      selectedProjectIdSubject.next('selected-project-id');
    });

    it('should dispatch getFilesAndFoldersFailure action when error is thrown', (done) => {
      projectsFacade.selectedProjectId$ = of('selected-project-id');
      const service = TestBed.inject(ProjectsService);
      service.getFilesAndFolders = jasmine
        .createSpy('ProjectsService.getFilesAndFolders')
        .and.returnValue(throwError('error'));

      effects = TestBed.inject(ProjectsEffects);
      effects.getFilesAndFolders$.subscribe((result) => {
        expect(service.getFilesAndFolders).toHaveBeenCalledTimes(1);
        expect(result).toEqual(ProjectsActions.getFilesAndFoldersFailure({ error: 'error' }));
        done();
      });

      actions$.next(ProjectsActions.getFilesAndFolders());
    });
  });

  describe('createAddress$', () => {
    it('should create the address and dispatch the createAddressSuccess action', () => {
      effects = TestBed.inject(ProjectsEffects);

      const response = {
        status: 201,
        statusText: 'Created',
        ok: true,
        type: HttpEventType.Response,
        body: {
          uuid: 'address-id',
        } as any,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.createAddress = jasmine.createSpy('createAddress').and.returnValue(of(response));

      let result;
      effects.createAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.createAddress({ createAddressRequest: { address: 'address' } as AddressRequest }));

      expect(service.createAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createAddressSuccess({ uuid: 'address-id' }));
    });

    it('should dispatch createAddressError action when error is thrown', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProfilesService);
      service.createAddress = jasmine.createSpy('createAddress').and.returnValue(throwError('error'));

      let result;
      effects.createAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.createAddress({ createAddressRequest: { address: 'address' } as AddressRequest }));

      expect(service.createAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('loadAddress$', () => {
    it('should load the address and dispatch the loadAddressSucess action', () => {
      effects = TestBed.inject(ProjectsEffects);
      const mockAddress = {
        uuid: 'uuid',
        address: 'address',
        addressLine2: 'addressLine2',
        city: 'city',
        country: 'country',
        postalCode: 'postalCode',
        state: 'state',
      } as AddressResponse;
      const service = TestBed.inject(ProfilesService);
      service.getAddressByUuid = jasmine.createSpy('getAddressByUuid').and.returnValue(of(mockAddress));

      let result;
      effects.getAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.loadAddress({ uuid: 'uuid' }));

      expect(service.getAddressByUuid).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadAddressSuccess({ addressResponse: mockAddress }));
    });

    it('should dispatch loadAddressError action when error is thrown', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProfilesService);
      service.getAddressByUuid = jasmine.createSpy('getAddressByUuid').and.returnValue(throwError('error'));

      let result;
      effects.getAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.loadAddress({ uuid: 'uuid' }));

      expect(service.getAddressByUuid).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.loadAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('updateAddress$', () => {
    it('should update the address and dispatch the updateAddressSucess action', () => {
      effects = TestBed.inject(ProjectsEffects);
      const mockAddress = {
        address: 'address',
        addressLine2: 'addressLine2',
        city: 'city',
        country: 'country',
        postalCode: 'postalCode',
        state: 'state',
      } as AddressRequest;

      const response = {
        status: 202,
        statusText: 'Accepted',
        ok: true,
        type: HttpEventType.Response,
        body: {
          uuid: 'address-id',
        } as any,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.updateAddress = jasmine.createSpy('updateAddress').and.returnValue(of(response));

      let result;
      effects.updateAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.updateAddress({ uuid: 'address-id', updateAddressRequest: mockAddress }));

      expect(service.updateAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.updateAddressSuccess({ uuid: 'address-id' }));
    });

    it('should dispatch updateAddressError action when status code is not 202', () => {
      effects = TestBed.inject(ProjectsEffects);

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
      service.updateAddress = jasmine.createSpy('updateAddress').and.returnValue(of(response));

      let result;
      effects.updateAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.updateAddress({ uuid: 'address-id', updateAddressRequest: undefined }));

      expect(service.updateAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.updateAddressFailure({ errorMessage: { error: 'error' } }));
    });

    it('should dispatch updateAddressError action when error is thrown', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProfilesService);
      service.updateAddress = jasmine.createSpy('updateAddress').and.returnValue(throwError('error'));

      let result;
      effects.updateAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.updateAddress({ uuid: 'uuid', updateAddressRequest: undefined }));

      expect(service.updateAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.updateAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('updateAddressSuccess$', () => {
    it('should dispatch loadAddress action when address was successfully updated', () => {
      effects = TestBed.inject(ProjectsEffects);

      let result;
      effects.updateAddressSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.updateAddressSuccess({ uuid: 'uuid' }));

      expect(result).toEqual(ProjectsActions.loadAddress({ uuid: 'uuid' }));
    });
  });

  describe('createAddressSuccess$', () => {
    it('should dispatch loadAddress action when address was successfully created', () => {
      effects = TestBed.inject(ProjectsEffects);

      let result;
      effects.createAddressSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.createAddressSuccess({ uuid: 'uuid' }));

      expect(result).toEqual(ProjectsActions.loadAddress({ uuid: 'uuid' }));
    });
  });

  describe('deleteAddress$', () => {
    it('should delete the address and dispatch the deleteAddressSucess action', () => {
      effects = TestBed.inject(ProjectsEffects);
      const response = {
        status: 202,
        statusText: 'Accepted',
        ok: true,
        type: HttpEventType.Response,
      } as HttpResponse<Object>;

      const service = TestBed.inject(ProfilesService);
      service.deleteAddress = jasmine.createSpy('deleteAddress').and.returnValue(of(response));

      let result;
      effects.deleteAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteAddress({ uuid: 'uuid' }));

      expect(service.deleteAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteAddressSuccess({ uuid: 'uuid' }));
    });

    it('should dispatch deleteAddressError action when status code is not 202', () => {
      effects = TestBed.inject(ProjectsEffects);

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
      service.deleteAddress = jasmine.createSpy('deleteAddress').and.returnValue(of(response));

      let result;
      effects.deleteAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteAddress({ uuid: 'address-id' }));

      expect(service.deleteAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteAddressFailure({ errorMessage: { error: 'error' } }));
    });

    it('should dispatch deleteAddressError action when error is thrown', () => {
      effects = TestBed.inject(ProjectsEffects);
      const service = TestBed.inject(ProfilesService);
      service.deleteAddress = jasmine.createSpy('deleteAddress').and.returnValue(throwError('error'));

      let result;
      effects.deleteAddress$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteAddress({ uuid: 'uuid' }));

      expect(service.deleteAddress).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.deleteAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('clearSelectedProjectOnCreateSuccess$', () => {
    it('should dispatch clearSelectedProjectUsers action when create was successfully', () => {
      effects = TestBed.inject(ProjectsEffects);
      const projectCreated = { id: '123456', name: 'Project 1' };
      let result;
      effects.clearSelectedProjectOnCreateSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.createProjectSuccess(<any>projectCreated));

      expect(result).toEqual(ProjectsActions.resetSelectedProject());
    });
  });

  describe('clearSelectedProjectOnEditSuccess$', () => {
    it('should dispatch clearSelectedProjectUsers action when create was successfully', () => {
      effects = TestBed.inject(ProjectsEffects);
      const projectCreated = { id: '123456', name: 'Project 1' };
      let result;
      effects.clearSelectedProjectOnEditSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.editProjectSuccessWithReset(<any>projectCreated));

      expect(result).toEqual(ProjectsActions.resetSelectedProject());
    });
  });

  describe('clearSelectedProjectOnDeleteSuccess$', () => {
    it('should dispatch clearSelectedProjectUsers action when create was successfully', () => {
      effects = TestBed.inject(ProjectsEffects);
      let result;
      effects.clearSelectedProjectOnDeleteSuccess$.subscribe((action) => (result = action));
      actions$.next(ProjectsActions.deleteProjectSuccess('123456'));

      expect(result).toEqual(ProjectsActions.resetSelectedProject());
    });
  });
});
