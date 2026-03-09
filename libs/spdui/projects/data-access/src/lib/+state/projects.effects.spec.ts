import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProfilesService, ProjectsActions, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse, SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SelectedProject } from '@hcworkspace/spdui/projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject, throwError } from 'rxjs';
import { SharedProjectsDesktopUiProjectsEffects } from './projects.effects';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SharedProjectsDesktopUiProjectsEffects;

  let projectsService: ProjectsService;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);
    spyOnAllFunctions(projectsService);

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
        { provide: ProjectsService, useValue: projectsService },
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
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'createProject').mockReturnValue(of(projectCreated));

      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(projectsService.createProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectSuccess({ ...projectCreated, currentUserRole: 'ADMIN' }));
    });

    it('should call createProject() method and send a message through the web-browser-bridge containing the newly created projectId', () => {
      const messageService = TestBed.inject(DotNetRequestMessageService);
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'createProject').mockReturnValue(of(projectCreated));
      const sendSpy = jest.spyOn(messageService, 'sendRequest');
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
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'createProject').mockReturnValue(of(projectCreated));
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1', currentUserRole: 'ADMIN' },
        usersToAdd: <any>[],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(projectsService.createProject).toHaveBeenCalledTimes(1);
      expect(result.payload.currentUserRole).toEqual('ADMIN');
    });

    it('should call addUsersToProject on the service if the project has users and dispatch createProjectSuccess action with the created project when service responds', () => {
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'createProject').mockReturnValue(of(projectCreated));
      jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(of('user created'));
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
      expect(projectsService.createProject).toHaveBeenCalledTimes(1);
      expect(projectsService.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.createProjectSuccess({ ...projectCreated, currentUserRole: 'ADMIN' }));
    });

    it('should show a toast error for 5 seconds with the user if the user failed to be invited to the project and error to the console but still return project created success', () => {
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'createProject').mockReturnValue(of(projectCreated));
      jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('Failed to invite people to project: ');

      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[{ email: 'lumbergh@innitech.com', role: 'ADMIN' }],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(projectsService.createProject).toHaveBeenCalledTimes(1);
      expect(projectsService.addUsersToProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectSuccess({ ...projectCreated, currentUserRole: 'ADMIN' }));
      expect(toastService.error).toHaveBeenCalledWith(
        'Failed to invite people to project: lumbergh@innitech.com',
        '',
        5000
      );
    });

    it('should dispatch createProjectError action when error is thrown from service', () => {
      jest.spyOn(projectsService, 'createProject').mockReturnValue(throwError('error'));
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[{ email: 'lumbergh@innitech.com', role: 'ADMIN' }],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(projectsService.createProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.createProjectError());
    });

    it('should send OnError message when error is thrown from service', () => {
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      jest.spyOn(projectsService, 'createProject').mockReturnValue(throwError({ message: 'error' }));
      const onErrorSpy = jest.spyOn(messageHandler, 'sendRequest');
      let result;
      effects.createProject$.subscribe((action) => (result = action));
      const saveConfig: SaveProjectConfig = {
        project: <any>{ name: 'Project 1' },
        usersToAdd: <any>[{ email: 'lumbergh@innitech.com', role: 'ADMIN' }],
      };

      //Act
      actions$.next(ProjectsActions.createProject(saveConfig));

      //Assert
      expect(projectsService.createProject).toHaveBeenCalledTimes(1);
      expect(onErrorSpy).toHaveBeenCalledWith('OnError', ['error']);
    });
  });

  describe('editProject$', () => {
    it('should call editProject() method and dispatch editProjectSuccess action with the edited project when service responds', () => {
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'editProject').mockReturnValue(of(projectCreated));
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
      expect(projectsService.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectCreated));
    });

    it('should set the currentUserRole after the service has returned the saved project ', () => {
      const projectCreated = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'editProject').mockReturnValue(of(projectCreated));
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
      expect(projectsService.editProject).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>expectedResult));
    });

    it('should call addUsersToProject on the service if the project has users to add and dispatch editProjectSuccess action with the edited project when service responds', () => {
      const projectEdited = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'editProject').mockReturnValue(of(projectEdited));
      jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(of({ id: 'asdf' }));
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
      expect(projectsService.editProject).toHaveBeenCalledTimes(1);
      expect(projectsService.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
    });

    it('should show a toast error message with failed user info if adding users failed AND return project edited success', () => {
      const projectEdited = { id: '123456', name: 'Project 1' } as ProjectResponse;
      jest.spyOn(projectsService, 'editProject').mockReturnValue(of(projectEdited));
      jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('Failed to invite people to project: ');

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
      expect(projectsService.editProject).toHaveBeenCalledTimes(1);
      expect(projectsService.addUsersToProject).toHaveBeenCalledTimes(2);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
      expect(toastService.error).toHaveBeenCalledWith('', '', 5000, expectedErrors);
    });

    it('should show a toast error message with combined error messages with user info if adding users failed AND removing users failed AND return project edited success', () => {
      const projectEdited = { id: '123456', name: 'Project 1' } as ProjectResponse;
      const editProjectSpy = jest.spyOn(projectsService, 'editProject').mockReturnValue(of(projectEdited));
      const addUsersToProjectSpy = jest
        .spyOn(projectsService, 'addUsersToProject')
        .mockReturnValue(throwError('error'));
      const removeUserFromProjectSpy = jest
        .spyOn(projectsService, 'removeUserFromProject')
        .mockReturnValue(throwError('error'));

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'projects.failedToInvitePeopleToProject') {
          return 'Failed to invite people to project: ';
        } else if (key === 'projects.failedToRemovePeopleFromProject') {
          return 'Failed to remove people from project: ';
        }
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
      expect(editProjectSpy).toHaveBeenCalledTimes(1);
      expect(addUsersToProjectSpy).toHaveBeenCalledTimes(2);
      expect(removeUserFromProjectSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProjectsActions.editProjectSuccess(<any>projectEdited));
      expect(toastService.error).toHaveBeenCalledWith('', '', 5000, expectedErrors);
    });

    it('should dispatch editProjectError action when error is thrown from service and not make calls to add or remove users', () => {
      const editProjectSpy = jest.spyOn(projectsService, 'editProject').mockReturnValue(throwError('error'));
      const addUsersToProjectSpy = jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(of({ id: 'asdf' }));
      const removeUserFromProjectSpy = jest.spyOn(projectsService, 'removeUserFromProject').mockReturnValue(of(null));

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
      expect(editProjectSpy).toHaveBeenCalledTimes(1);
      expect(addUsersToProjectSpy).not.toHaveBeenCalled();
      expect(removeUserFromProjectSpy).not.toHaveBeenCalled();
      expect(result).toEqual(ProjectsActions.editProjectError());
    });

    it('should send OnError message when error is thrown from service', () => {
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      jest.spyOn(projectsService, 'editProject').mockReturnValue(throwError({ message: 'error' }));
      jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(of({ id: 'asdf' }));
      jest.spyOn(projectsService, 'addUsersToProject').mockReturnValue(of(null));
      const onErrorSpy = jest.spyOn(messageHandler, 'sendRequest');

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
