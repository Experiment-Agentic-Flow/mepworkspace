import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import { Project, ProjectPriority, ProjectStatus } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import * as DataAccessActions from './actions';
import { ApiErrors, DataAccessFacade } from './facade';
import { fabQuery } from './selectors';

describe('DataAccessFacade', () => {
  let facade: DataAccessFacade;
  let store: MockStore;
  let actions$: ReplaySubject<any>;
  let mockMepAuthenticateFacade: {
    sessionToken$: BehaviorSubject<SessionToken>;
  };

  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Test Project 1',
      location: 'New York',
      startDate: new Date('2024-01-01'),
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
    } as Project,
    {
      id: '2',
      name: 'Test Project 2',
      location: 'Los Angeles',
      startDate: new Date('2024-02-01'),
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
    } as Project,
  ];

  const mockUsers: User[] = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
    } as User,
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
    } as User,
  ];

  const mockTasks: Task[] = [
    {
      id: '1',
      name: 'Task 1',
      workPackageId: 'wp-1',
      status: 'Todo',
      priority: 'High',
      assignedTo: 'user-1',
      dueDate: '2024-01-15',
      description: 'Test task 1',
      estimatedHours: 8,
      actualHours: 0,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: '2',
      name: 'Task 2',
      workPackageId: 'wp-1',
      status: 'In Progress',
      priority: 'Medium',
      assignedTo: 'user-2',
      dueDate: '2024-01-20',
      description: 'Test task 2',
      estimatedHours: 16,
      actualHours: 4,
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-05T00:00:00Z',
    },
  ];

  const mockSampleStrings = ['string1', 'string2', 'string3'];

  const initialState = {
    sampleStrings: [],
    projects: [],
    users: [],
    tasks: [],
    loading: false,
    error: null,
  };

  beforeEach(() => {
    actions$ = new ReplaySubject<any>(1);

    // Create mock MepAuthenticateFacade with sessionToken$ observable
    mockMepAuthenticateFacade = {
      sessionToken$: new BehaviorSubject<SessionToken>(null),
    };

    TestBed.configureTestingModule({
      providers: [
        DataAccessFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
      ],
    });

    facade = TestBed.inject(DataAccessFacade);
    store = TestBed.inject(MockStore);

    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Facade Initialization', () => {
    it('should create', () => {
      expect(facade).toBeTruthy();
    });

    it('should initialize observables', () => {
      expect(facade.sampleStrings$).toBeDefined();
      expect(facade.projects$).toBeDefined();
      expect(facade.users$).toBeDefined();
      expect(facade.tasks$).toBeDefined();
      expect(facade.loading$).toBeDefined();
      expect(facade.error$).toBeDefined();
    });

    it('should initialize action observables', () => {
      expect(facade.createProjectSuccess$).toBeDefined();
      expect(facade.createProjectFailure$).toBeDefined();
    });

    it('should initialize signal properties with default values', () => {
      expect(facade.sandboxMode()).toBe(false);
      expect(facade.mockDataMode()).toBe(false);
    });
  });

  describe('Session Token Subscription', () => {
    it('should initialize sessionToken with null', () => {
      expect(facade.sessionToken).toBeNull();
    });

    it('should update sessionToken when mepAuthenticateFacade emits a new token', () => {
      const mockToken: SessionToken = {
        uuid: 'test-uuid-123',
        expires: '2026-12-31T23:59:59Z',
        accessToken: 'test-access-token-123',
        name: 'Test User',
        email: 'test@example.com',
        roles: ['user'],
        jwt: 'test-jwt-token',
      };

      // Emit new session token
      mockMepAuthenticateFacade.sessionToken$.next(mockToken);

      // Verify property was updated
      expect(facade.sessionToken).toEqual(mockToken);
    });

    it('should update sessionToken multiple times', () => {
      const firstToken: SessionToken = {
        uuid: 'first-uuid',
        expires: '2026-01-01T23:59:59Z',
        accessToken: 'first-access-token',
        name: 'First User',
        email: 'first@example.com',
        roles: ['user'],
        jwt: 'first-jwt-token',
      };

      const secondToken: SessionToken = {
        uuid: 'second-uuid',
        expires: '2026-02-01T23:59:59Z',
        accessToken: 'second-access-token',
        name: 'Second User',
        email: 'second@example.com',
        roles: ['admin'],
        jwt: 'second-jwt-token',
      };

      // First emission
      mockMepAuthenticateFacade.sessionToken$.next(firstToken);
      expect(facade.sessionToken).toEqual(firstToken);

      // Second emission
      mockMepAuthenticateFacade.sessionToken$.next(secondToken);
      expect(facade.sessionToken).toEqual(secondToken);
    });

    it('should handle null session token updates', () => {
      const mockToken: SessionToken = {
        uuid: 'test-uuid',
        expires: '2026-12-31T23:59:59Z',
        accessToken: 'test-access-token',
        name: 'Test User',
        email: 'test@example.com',
        roles: ['user'],
        jwt: 'test-jwt-token',
      };

      // Set a token
      mockMepAuthenticateFacade.sessionToken$.next(mockToken);
      expect(facade.sessionToken).toEqual(mockToken);

      // Clear the token (set to null)
      mockMepAuthenticateFacade.sessionToken$.next(null);
      expect(facade.sessionToken).toBeNull();
    });
  });

  describe('Selectors', () => {
    it('should select sampleStrings from state', (done) => {
      store.overrideSelector(fabQuery.getSampleStrings, mockSampleStrings);
      store.refreshState();

      facade.sampleStrings$.subscribe((strings) => {
        expect(strings).toEqual(mockSampleStrings);
        done();
      });
    });

    it('should select projects from state', (done) => {
      store.overrideSelector(fabQuery.getProjects, mockProjects);
      store.refreshState();

      facade.projects$.subscribe((projects) => {
        expect(projects).toEqual(mockProjects);
        expect(projects.length).toBe(2);
        done();
      });
    });

    it('should select users from state', (done) => {
      store.overrideSelector(fabQuery.getUsers, mockUsers);
      store.refreshState();

      facade.users$.subscribe((users) => {
        expect(users).toEqual(mockUsers);
        expect(users.length).toBe(2);
        done();
      });
    });

    it('should select tasks from state', (done) => {
      store.overrideSelector(fabQuery.getTasks, mockTasks);
      store.refreshState();

      facade.tasks$.subscribe((tasks) => {
        expect(tasks).toEqual(mockTasks);
        expect(tasks.length).toBe(2);
        done();
      });
    });

    it('should select loading state', (done) => {
      store.overrideSelector(fabQuery.getLoading, true);
      store.refreshState();

      facade.loading$.subscribe((loading) => {
        expect(loading).toBe(true);
        done();
      });
    });

    it('should select error state', (done) => {
      const mockError = { message: 'Test error' };
      store.overrideSelector(fabQuery.getError, mockError);
      store.refreshState();

      facade.error$.subscribe((error) => {
        expect(error).toEqual(mockError);
        done();
      });
    });
  });

  describe('Action Dispatchers', () => {
    it('should dispatch getSampleStrings action', () => {
      facade.getSampleStrings();

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getSampleStrings());
    });

    it('should dispatch getProjects action', () => {
      facade.getProjects();

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getProjects({ page: 1, pageSize: 100 }));
    });

    it('should dispatch getUsers action', () => {
      facade.getUsers();

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getUsers());
    });

    it('should dispatch getTasks action', () => {
      facade.getTasks();

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getTasks());
    });

    it('should dispatch createProject action with project data', () => {
      const newProject: Partial<Project> = {
        name: 'New Project',
        location: 'Chicago',
        startDate: new Date('2024-03-01'),
        status: ProjectStatus.Planning,
        priority: ProjectPriority.High,
      };

      facade.createProject(newProject);

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.createProject({ project: newProject }));
    });

    it('should dispatch deleteProject action with project data', () => {
      const projectToDelete: Project = {
        id: '1',
        name: 'Project to Delete',
        location: 'San Francisco',
        startDate: new Date('2024-01-01'),
        status: ProjectStatus.Active,
        priority: ProjectPriority.Low,
      } as Project;

      facade.deleteProject(projectToDelete);

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.deleteProject({ project: projectToDelete }));
    });

    it('should dispatch getPicklists action with list names and set picklistsRead signal to true', () => {
      const listNames = ['locationRegion', 'projectType', 'buildingType'];

      expect(facade.picklistsRead()).toBe(false);

      facade.getPicklists(listNames);

      expect(facade.picklistsRead()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getPicklists({ listNames }));
    });

    it('should dispatch getPicklists action with empty list', () => {
      const listNames: string[] = [];

      facade.getPicklists(listNames);

      expect(facade.picklistsRead()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getPicklists({ listNames }));
    });

    it('should dispatch getPicklists action with single list name', () => {
      const listNames = ['contractType'];

      facade.getPicklists(listNames);

      expect(facade.picklistsRead()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getPicklists({ listNames }));
    });
  });

  describe('API Error Management', () => {
    it('should clear API errors when clearApiErrors is called', () => {
      // Set initial error state
      const mockError: ApiErrors = {
        title: 'Test Error',
        errors: { key: 'field1', value: ['Error message 1', 'Error message 2'] },
      };
      facade.apiErrors.set(mockError);

      // Verify error was set
      expect(facade.apiErrors()).toEqual(mockError);

      // Clear errors
      facade.clearApiErrors();

      // Verify errors are cleared
      expect(facade.apiErrors()).toBeNull();
    });

    it('should handle clearing errors when apiErrors is already null', () => {
      // Ensure apiErrors is null
      expect(facade.apiErrors()).toBeNull();

      // Clear errors (should not throw)
      facade.clearApiErrors();

      // Verify still null
      expect(facade.apiErrors()).toBeNull();
    });
  });

  describe('Action Effects Observables', () => {
    it('should emit when createProjectSuccess action is dispatched', (done) => {
      const createdProject: Project = {
        id: '3',
        name: 'Created Project',
        location: 'Boston',
        startDate: new Date('2024-04-01'),
        status: ProjectStatus.Active,
        priority: ProjectPriority.Medium,
      } as Project;

      facade.createProjectSuccess$.subscribe(() => {
        done();
      });

      actions$.next(DataAccessActions.createProjectSuccess({ project: createdProject }));
    });

    it('should emit when createProjectFailure action is dispatched', (done) => {
      const error = { message: 'Failed to create project' };

      facade.createProjectFailure$.subscribe(() => {
        done();
      });

      actions$.next(DataAccessActions.createProjectFailure({ error }));
    });

    it('should not emit for other action types', (done) => {
      let emitted = false;

      facade.createProjectSuccess$.subscribe(() => {
        emitted = true;
      });

      actions$.next(DataAccessActions.getProjects({ page: 1, pageSize: 100 }));

      setTimeout(() => {
        expect(emitted).toBe(false);
        done();
      }, 100);
    });
  });

  describe('Sandbox Mode', () => {
    it('should enable sandbox mode', () => {
      facade.setSandboxMode(true);
      expect(facade.sandboxMode()).toBe(true);
    });

    it('should disable sandbox mode', () => {
      facade.setSandboxMode(true);
      facade.setSandboxMode(false);
      expect(facade.sandboxMode()).toBe(false);
    });

    it('should reset sandbox mode to false', () => {
      facade.setSandboxMode(true);
      facade.resetSandboxMode();
      expect(facade.sandboxMode()).toBe(false);
    });

    it('should handle multiple sandbox mode toggles', () => {
      expect(facade.sandboxMode()).toBe(false);
      facade.setSandboxMode(true);
      expect(facade.sandboxMode()).toBe(true);
      facade.setSandboxMode(false);
      expect(facade.sandboxMode()).toBe(false);
      facade.setSandboxMode(true);
      expect(facade.sandboxMode()).toBe(true);
    });
  });

  describe('Mock Data Mode', () => {
    it('should enable mock data mode', () => {
      facade.setMockDataMode(true);
      expect(facade.mockDataMode()).toBe(true);
    });

    it('should disable mock data mode', () => {
      facade.setMockDataMode(true);
      facade.setMockDataMode(false);
      expect(facade.mockDataMode()).toBe(false);
    });

    it('should reset mock data mode to false', () => {
      facade.setMockDataMode(true);
      facade.resetMockDataMode();
      expect(facade.mockDataMode()).toBe(false);
    });

    it('should handle multiple mock data mode toggles', () => {
      expect(facade.mockDataMode()).toBe(false);
      facade.setMockDataMode(true);
      expect(facade.mockDataMode()).toBe(true);
      facade.setMockDataMode(false);
      expect(facade.mockDataMode()).toBe(false);
      facade.setMockDataMode(true);
      expect(facade.mockDataMode()).toBe(true);
    });
  });

  describe('Sandbox and Mock Data Mode Independence', () => {
    it('should allow independent sandbox and mock data mode states', () => {
      facade.setSandboxMode(true);
      facade.setMockDataMode(false);
      expect(facade.sandboxMode()).toBe(true);
      expect(facade.mockDataMode()).toBe(false);

      facade.setSandboxMode(false);
      facade.setMockDataMode(true);
      expect(facade.sandboxMode()).toBe(false);
      expect(facade.mockDataMode()).toBe(true);
    });

    it('should allow both modes to be enabled simultaneously', () => {
      facade.setSandboxMode(true);
      facade.setMockDataMode(true);
      expect(facade.sandboxMode()).toBe(true);
      expect(facade.mockDataMode()).toBe(true);
    });

    it('should reset modes independently', () => {
      facade.setSandboxMode(true);
      facade.setMockDataMode(true);

      facade.resetSandboxMode();
      expect(facade.sandboxMode()).toBe(false);
      expect(facade.mockDataMode()).toBe(true);

      facade.resetMockDataMode();
      expect(facade.mockDataMode()).toBe(false);
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete project creation workflow', (done) => {
      const newProject: Partial<Project> = {
        name: 'Integration Test Project',
        location: 'Seattle',
      };

      let successEmitted = false;

      facade.createProjectSuccess$.subscribe(() => {
        successEmitted = true;
      });

      facade.createProject(newProject);

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.createProject({ project: newProject }));

      const createdProject: Project = {
        id: '10',
        ...newProject,
        startDate: new Date(),
        status: ProjectStatus.Active,
        priority: ProjectPriority.Medium,
      } as Project;

      actions$.next(DataAccessActions.createProjectSuccess({ project: createdProject }));

      setTimeout(() => {
        expect(successEmitted).toBe(true);
        done();
      }, 100);
    });

    it('should handle data loading workflow', () => {
      facade.getSampleStrings();
      facade.getProjects();
      facade.getUsers();
      facade.getTasks();

      expect(store.dispatch).toHaveBeenCalledTimes(4);
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getSampleStrings());
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getProjects({ page: 1, pageSize: 100 }));
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getUsers());
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getTasks());
    });

    it('should handle complete project deletion workflow', () => {
      const projectToDelete: Project = {
        id: '99',
        name: 'Project to Delete',
        location: 'Miami',
        startDate: new Date('2024-01-01'),
        status: ProjectStatus.Active,
        priority: ProjectPriority.Medium,
      } as Project;

      facade.deleteProject(projectToDelete);

      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.deleteProject({ project: projectToDelete }));
    });
  });
});
