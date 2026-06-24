import { TestBed } from '@angular/core/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import * as DataAccessActions from './actions';
import { DataAccessEffects } from './effects';
import { DataAccessService } from './service';

describe('DataAccessEffects', () => {
  let actions$: Observable<Action>;
  let effects: DataAccessEffects;
  let dataAccessService: jest.Mocked<DataAccessService>;
  let mepToastService: jest.Mocked<MepToastService>;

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
  const mockUsers: User[] = [{ id: '1', name: 'John Doe', email: 'john@example.com', role: 'Admin' }];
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
  const mockError = { message: 'Test error' };

  beforeEach(() => {
    const dataAccessServiceMock = {
      getPicklists: jest.fn(),
      getSampleStrings: jest.fn(),
      getProjects: jest.fn(),
      getUsers: jest.fn(),
      getTasks: jest.fn(),
      createProject: jest.fn(),
      deleteProject: jest.fn(),
    };

    const mepToastServiceMock = {
      success: jest.fn(),
      error: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        DataAccessEffects,
        provideMockActions(() => actions$),
        { provide: DataAccessService, useValue: dataAccessServiceMock },
        { provide: MepToastService, useValue: mepToastServiceMock },
      ],
    });

    effects = TestBed.inject(DataAccessEffects);
    dataAccessService = TestBed.inject(DataAccessService) as jest.Mocked<DataAccessService>;
    mepToastService = TestBed.inject(MepToastService) as jest.Mocked<MepToastService>;
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('getPicklists$', () => {
    it('should return getPicklistsSuccess action on success', (done) => {
      const mockListNames = ['status', 'priority'];
      const mockLists = [
        {
          listName: 'status',
          list: [
            { key: '1', value: 'Active' },
            { key: '2', value: 'Inactive' },
          ],
        },
        {
          listName: 'priority',
          list: [
            { key: 'high', value: 'High' },
            { key: 'medium', value: 'Medium' },
            { key: 'low', value: 'Low' },
          ],
        },
      ];

      dataAccessService.getPicklists.mockReturnValue(of(mockLists));
      actions$ = of(DataAccessActions.getPicklists({ listNames: mockListNames }));

      effects.getPicklists$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getPicklistsSuccess({ lists: mockLists }));
        expect(dataAccessService.getPicklists).toHaveBeenCalledWith(mockListNames);
        done();
      });
    });

    it('should return getPicklistsFailure action and show error toast on error', (done) => {
      const mockListNames = ['status', 'priority'];
      const mockError = { message: 'Failed to fetch picklists' };

      dataAccessService.getPicklists.mockReturnValue(throwError(() => mockError));
      actions$ = of(DataAccessActions.getPicklists({ listNames: mockListNames }));

      effects.getPicklists$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getPicklistsFailure({ error: mockError }));
        expect(dataAccessService.getPicklists).toHaveBeenCalledWith(mockListNames);
        expect(mepToastService.error).toHaveBeenCalledWith(
          'Error retrieving picklists',
          'toastError-getPicklists',
          5000
        );
        done();
      });
    });
  });

  describe('getSampleStrings$', () => {
    it('should return getSampleStringsSuccess action on success', (done) => {
      dataAccessService.getSampleStrings.mockReturnValue(of(mockStrings));
      actions$ = of(DataAccessActions.getSampleStrings());

      effects.getSampleStrings$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getSampleStringsSuccess({ strings: mockStrings }));
        expect(dataAccessService.getSampleStrings).toHaveBeenCalled();
        done();
      });
    });

    it('should return getSampleStringsFailure action on error', (done) => {
      dataAccessService.getSampleStrings.mockReturnValue(throwError(() => mockError));
      actions$ = of(DataAccessActions.getSampleStrings());

      effects.getSampleStrings$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getSampleStringsFailure({ error: mockError }));
        expect(dataAccessService.getSampleStrings).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('getProjects$', () => {
    it('should return getProjectsSuccess action on success', (done) => {
      const mockResponse = {
        data: mockProjects,
        pagination: {
          pageIndex: 0,
          pageSize: 10,
          totalItems: 1,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
        meta: {
          totalActiveProjects: 1,
          totalAvgCompletion: 50,
        },
      };
      dataAccessService.getProjects.mockReturnValue(of(mockResponse));
      actions$ = of(DataAccessActions.getProjects({ page: 1, pageSize: 10 }));

      effects.getProjects$.subscribe((action) => {
        expect(action).toEqual(
          DataAccessActions.getProjectsSuccess({
            response: mockResponse,
            append: false,
          })
        );
        expect(dataAccessService.getProjects).toHaveBeenCalledWith(1, 10);
        done();
      });
    });

    it('should return getProjectsFailure action on error', (done) => {
      const errorWithTitle = { error: { title: 'Server error' } };
      dataAccessService.getProjects.mockReturnValue(throwError(() => errorWithTitle));
      actions$ = of(DataAccessActions.getProjects({ page: 1, pageSize: 10 }));

      effects.getProjects$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getProjectsFailure({ error: errorWithTitle }));
        expect(dataAccessService.getProjects).toHaveBeenCalledWith(1, 10);
        expect(mepToastService.error).toHaveBeenCalledWith(
          'Error retrieving projects - Server error',
          'toastError-getProjects',
          5000
        );
        done();
      });
    });

    it('should classify status=0 errors as network or CORS issue', (done) => {
      const networkError = { status: 0, message: 'Unknown Error' };
      dataAccessService.getProjects.mockReturnValue(throwError(() => networkError));
      actions$ = of(DataAccessActions.getProjects({ page: 1, pageSize: 10 }));

      effects.getProjects$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getProjectsFailure({ error: networkError }));
        expect(mepToastService.error).toHaveBeenCalledWith(
          'Error retrieving projects - Unable to reach project API (network/CORS). Verify corsaURI and backend CORS policy.',
          'toastError-getProjects',
          5000
        );
        done();
      });
    });
  });

  describe('getUsers$', () => {
    it('should return getUsersSuccess action on success', (done) => {
      dataAccessService.getUsers.mockReturnValue(of(mockUsers));
      actions$ = of(DataAccessActions.getUsers());

      effects.getUsers$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getUsersSuccess({ users: mockUsers }));
        expect(dataAccessService.getUsers).toHaveBeenCalled();
        done();
      });
    });

    it('should return getUsersFailure action on error', (done) => {
      dataAccessService.getUsers.mockReturnValue(throwError(() => mockError));
      actions$ = of(DataAccessActions.getUsers());

      effects.getUsers$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getUsersFailure({ error: mockError }));
        expect(dataAccessService.getUsers).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('getTasks$', () => {
    it('should return getTasksSuccess action on success', (done) => {
      dataAccessService.getTasks.mockReturnValue(of(mockTasks));
      actions$ = of(DataAccessActions.getTasks());

      effects.getTasks$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getTasksSuccess({ tasks: mockTasks }));
        expect(dataAccessService.getTasks).toHaveBeenCalled();
        done();
      });
    });

    it('should return getTasksFailure action on error', (done) => {
      dataAccessService.getTasks.mockReturnValue(throwError(() => mockError));
      actions$ = of(DataAccessActions.getTasks());

      effects.getTasks$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.getTasksFailure({ error: mockError }));
        expect(dataAccessService.getTasks).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('createProject$', () => {
    const projectData: Partial<Project> = {
      name: 'New Project',
      location: 'North America',
      description: 'New project description',
    };

    it('should return createProjectSuccess and show success toast on success', (done) => {
      dataAccessService.createProject.mockReturnValue(of(mockProjects[0]));
      actions$ = of(DataAccessActions.createProject({ project: projectData }));

      effects.createProject$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.createProjectSuccess({ project: mockProjects[0] }));
        expect(dataAccessService.createProject).toHaveBeenCalledWith(projectData);
        expect(mepToastService.success).toHaveBeenCalledWith('Project created successfully');
        done();
      });
    });

    it('should return createProjectFailure and show error toast on error', (done) => {
      const errorWithTitle = { error: { title: 'Validation failed' } };
      dataAccessService.createProject.mockReturnValue(throwError(() => errorWithTitle));
      actions$ = of(DataAccessActions.createProject({ project: projectData }));

      effects.createProject$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.createProjectFailure({ error: errorWithTitle }));
        expect(dataAccessService.createProject).toHaveBeenCalledWith(projectData);
        expect(mepToastService.error).toHaveBeenCalledWith(
          'Error creating project - Validation failed',
          'toastError-createProject',
          5000
        );
        done();
      });
    });
  });

  describe('deleteProject$', () => {
    const projectToDelete: Project = mockProjects[0];

    it('should return deleteProjectSuccess and show success toast on success', (done) => {
      dataAccessService.deleteProject.mockReturnValue(of(undefined));
      actions$ = of(DataAccessActions.deleteProject({ project: projectToDelete }));

      effects.deleteProject$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.deleteProjectSuccess({ project: projectToDelete }));
        expect(dataAccessService.deleteProject).toHaveBeenCalledWith(projectToDelete);
        expect(mepToastService.success).toHaveBeenCalledWith('Project deleted successfully');
        done();
      });
    });

    it('should return deleteProjectFailure and show error toast on error', (done) => {
      const errorWithTitle = { error: { title: 'Project not found' } };
      dataAccessService.deleteProject.mockReturnValue(throwError(() => errorWithTitle));
      actions$ = of(DataAccessActions.deleteProject({ project: projectToDelete }));

      effects.deleteProject$.subscribe((action) => {
        expect(action).toEqual(DataAccessActions.deleteProjectFailure({ error: errorWithTitle }));
        expect(dataAccessService.deleteProject).toHaveBeenCalledWith(projectToDelete);
        expect(mepToastService.error).toHaveBeenCalledWith(
          'Error deleting project - Project not found',
          'toastError-deleteProject',
          5000
        );
        done();
      });
    });
  });
});
