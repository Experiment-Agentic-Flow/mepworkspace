import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { DataAccessFacade } from './facade';
import * as DataAccessActions from './actions';
import { sampleQuery } from './selectors';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';

describe('DataAccessFacade', () => {
  let facade: DataAccessFacade;
  let store: MockStore;

  const mockStrings = ['Alpha', 'Bravo', 'Charlie'];
  const mockProjects: Project[] = [
    {
      id: 'PROJ-001',
      name: 'Test Project',
      location: 'North America',
      description: 'Test Description',
      status: 'in-progress' as any,
      priority: 'high' as any,
      materialType: 'steel',
      teamSize: 5,
      budget: 100000,
      spent: 50000,
      completion: 50,
      startDate: '2024-01-01',
      estimatedCompletion: '2024-12-31',
      color: '#0e416c',
      createdAt: '2024-01-01',
      createdBy: 'user1',
      lastModifiedAt: '2024-01-01',
      lastModifiedBy: 'user1',
    },
  ];
  const mockUsers: User[] = [
    { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  ];
  const mockTasks: Task[] = [
    {
      id: '1',
      name: 'Task 1',
      workPackageId: 'WP-001',
      status: 'Todo',
      priority: 'High',
      assignedTo: 'user1',
      dueDate: '2024-12-31',
      description: 'Test task',
      estimatedHours: 8,
      actualHours: 0,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    },
  ];

  const initialState = {
    fabuiDataAccess: {
      sampleStrings: mockStrings,
      projects: mockProjects,
      users: mockUsers,
      tasks: mockTasks,
      loading: false,
      error: null,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DataAccessFacade, provideMockStore({ initialState })],
    });

    facade = TestBed.inject(DataAccessFacade);
    store = TestBed.inject(Store) as MockStore;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('Selectors', () => {
    it('should select sample strings', (done) => {
      facade.sampleStrings$.subscribe((strings) => {
        expect(strings).toEqual(mockStrings);
        done();
      });
    });

    it('should select projects', (done) => {
      facade.projects$.subscribe((projects) => {
        expect(projects).toEqual(mockProjects);
        done();
      });
    });

    it('should select users', (done) => {
      facade.users$.subscribe((users) => {
        expect(users).toEqual(mockUsers);
        done();
      });
    });

    it('should select tasks', (done) => {
      facade.tasks$.subscribe((tasks) => {
        expect(tasks).toEqual(mockTasks);
        done();
      });
    });

    it('should select loading state', (done) => {
      facade.loading$.subscribe((loading) => {
        expect(loading).toBe(false);
        done();
      });
    });

    it('should select error state', (done) => {
      facade.error$.subscribe((error) => {
        expect(error).toBeNull();
        done();
      });
    });
  });

  describe('Actions', () => {
    it('should dispatch getSampleStrings action', () => {
      facade.getSampleStrings();
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getSampleStrings());
    });

    it('should dispatch getProjects action', () => {
      facade.getProjects();
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getProjects());
    });

    it('should dispatch getUsers action', () => {
      facade.getUsers();
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getUsers());
    });

    it('should dispatch getTasks action', () => {
      facade.getTasks();
      expect(store.dispatch).toHaveBeenCalledWith(DataAccessActions.getTasks());
    });

    it('should dispatch createProject action', () => {
      const projectData: Partial<Project> = {
        name: 'New Project',
        location: 'North America',
      };
      facade.createProject(projectData);
      expect(store.dispatch).toHaveBeenCalledWith(
        DataAccessActions.createProject({ project: projectData })
      );
    });
  });

  describe('Sandbox Mode', () => {
    it('should have sandboxMode signal initialized to false', () => {
      expect(facade.sandboxMode()).toBe(false);
    });

    it('should enable sandbox mode', () => {
      facade.setSandboxMode(true);
      expect(facade.sandboxMode()).toBe(true);
    });

    it('should disable sandbox mode', () => {
      facade.setSandboxMode(true);
      facade.setSandboxMode(false);
      expect(facade.sandboxMode()).toBe(false);
    });

    it('should reset sandbox mode', () => {
      facade.setSandboxMode(true);
      facade.resetSandboxMode();
      expect(facade.sandboxMode()).toBe(false);
    });
  });

  describe('Mock Data Mode', () => {
    it('should have mockDataMode signal initialized to false', () => {
      expect(facade.mockDataMode()).toBe(false);
    });

    it('should enable mock data mode', () => {
      facade.setMockDataMode(true);
      expect(facade.mockDataMode()).toBe(true);
    });

    it('should disable mock data mode', () => {
      facade.setMockDataMode(true);
      facade.setMockDataMode(false);
      expect(facade.mockDataMode()).toBe(false);
    });

    it('should reset mock data mode', () => {
      facade.setMockDataMode(true);
      facade.resetMockDataMode();
      expect(facade.mockDataMode()).toBe(false);
    });
  });
});
