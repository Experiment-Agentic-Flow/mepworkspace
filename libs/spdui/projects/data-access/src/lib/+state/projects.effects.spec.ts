import { TestBed } from '@angular/core/testing';
import { SelectedProject } from '@hcworkspace/spdui/projects/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProfilesService, ProjectsActions, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { SharedProjectsDesktopUiProjectsEffects } from './projects.effects';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SharedProjectsDesktopUiProjectsEffects;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = {
      translate: () => {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as any;
    const SharedProjectsDesktopUiProjectsFacadeStub = {
      connectLicenseId$: of('LIC_123456'),
      selectedProjectEvent$: of({ event: 'OnTest', projectId: 'PRJ_123456' }),
      setSelectedProjectEvent(selectedProject: SelectedProject) {},
    } as any;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedProjectsDesktopUiProjectsEffects,
        { provide: ProjectsService, useFactory: () => MockService(ProjectsService) },
        { provide: ProfilesService, useFactory: () => MockService(ProfilesService) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: DotNetRequestMessageService, useFactory: () => MockService(DotNetRequestMessageService) },
        { provide: SharedProjectsDesktopUiProjectsFacade, useFactory: () => SharedProjectsDesktopUiProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SharedProjectsDesktopUiProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SharedProjectsDesktopUiProjectsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createProject$', () => {
    it('should call createProject() method and dispatch createProjectSuccess action with the created project when service responds', () => {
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

    it('should call createProject() method and send a message through the web-browser-bridge containing the newly created projectId', () => {
      const service = TestBed.inject(ProjectsService);
      const messageService = TestBed.inject(DotNetRequestMessageService);
      const projectCreated = { id: '123456', name: 'Project 1' };
      service.createProject = jasmine.createSpy('createProject').and.returnValue(of(projectCreated));
      const sendSpy = spyOn(messageService, 'sendRequest');
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(sendSpy).toHaveBeenCalledWith('OnProjectCreated', [projectCreated.id]);
    });

    it('should call createProject() method and set currentUserRole to ADMIN', () => {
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

    it('should dispatch createProjectError action when error is thrown from service', () => {
      const service = TestBed.inject(ProjectsService);
      const projectsData = [{ name: 'Project 1' }];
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

    it('should send OnError message when error is thrown from service', () => {
      const service = TestBed.inject(ProjectsService);
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      const projectsData = [{ name: 'Project 1' }];
      service.createProject = jasmine.createSpy('createProject').and.returnValue(throwError({ message: 'error' }));
      const onErrorSpy = spyOn(messageHandler, 'sendRequest');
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
      expect(onErrorSpy).toHaveBeenCalledWith('OnError', ['error']);
    });
  });

  describe('editProject$', () => {
    it('should call editProject() method and dispatch editProjectSuccess action with the edited project when service responds', () => {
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
        resetProject: false,
      };
      const expectedResult = { id: '123456', name: 'Project 1', currentUserRole: 'TEST_ADMIN' };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>expectedResult));
    });

    it('should set the currentUserRole after the service has returned the saved project ', () => {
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
      };

      //Act
      actions$.next(ProjectsActions.editProject(saveConfig));

      //Assert
      expect(service.editProject).toHaveBeenCalledTimes(1);
      expect(service.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
    });

    it('should call addUsersToProject on the service if the project has users to add and dispatch editProjectSuccessWithReset action with the edited project when service responds and is set to reset selected project', () => {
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

    it('should send OnError message when error is thrown from service', () => {
      const service = TestBed.inject(ProjectsService);
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      service.editProject = jasmine.createSpy('editProject').and.returnValue(throwError({ message: 'error' }));
      service.addUsersToProject = jasmine.createSpy('addUsersToProject').and.returnValue(of({ id: 'asdf' }));
      service.removeUserFromProject = jasmine.createSpy('addUsersToProject').and.returnValue(of(null));
      const onErrorSpy = spyOn(messageHandler, 'sendRequest');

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
      expect(onErrorSpy).toHaveBeenCalledWith('OnError', ['error']);
    });
  });
});
