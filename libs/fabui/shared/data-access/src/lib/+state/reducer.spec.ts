import { Project, ProjectPriority, ProjectStatus } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import * as DataAccessActions from './actions';
import { dataAccessReducer, DataAccessState, initialState } from './reducer';

describe('DataAccessReducer', () => {
  const mockStrings = ['Alpha', 'Bravo', 'Charlie'];
  const mockProjects: Project[] = [
    {
      id: 'PROJ-001',
      name: 'Test Project',
      location: 'North America',
      description: 'Test Description',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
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

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = { type: 'Unknown' };
      const result = dataAccessReducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  describe('getPicklists actions', () => {
    const mockPicklists = [
      { listName: 'locationRegion', list: [{ key: 'NA', value: 'North America' }] },
      { listName: 'projectType', list: [{ key: 'RES', value: 'Residential' }] },
      { listName: 'projectSortOption', list: [{ key: 'NAME', value: 'Name' }] },
      { listName: 'buildingType', list: [{ key: 'COMM', value: 'Commercial' }] },
      { listName: 'materialOption', list: [{ key: 'STEEL', value: 'Steel' }] },
      { listName: 'materialType', list: [{ key: 'PIPE', value: 'Pipe' }] },
      { listName: 'country', list: [{ key: 'US', value: 'United States' }] },
      { listName: 'contractType', list: [{ key: 'FIXED', value: 'Fixed Price' }] },
    ];

    it('should set loading to true on getPicklists', () => {
      const action = DataAccessActions.getPicklists({ listNames: ['locationRegion', 'projectType'] });
      const result = dataAccessReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle getPicklistsSuccess and populate all picklists', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getPicklistsSuccess({ lists: mockPicklists });
      const result = dataAccessReducer(loadingState, action);

      expect(result.locationRegionPicklist).toEqual(mockPicklists[0].list);
      expect(result.projectTypePicklist).toEqual(mockPicklists[1].list);
      expect(result.projectSortPicklist).toEqual(mockPicklists[2].list);
      expect(result.buildingTypePicklist).toEqual(mockPicklists[3].list);
      expect(result.materialOptionPicklist).toEqual(mockPicklists[4].list);
      expect(result.materialTypePicklist).toEqual(mockPicklists[5].list);
      expect(result.countryPicklist).toEqual(mockPicklists[6].list);
      expect(result.contractTypePicklist).toEqual(mockPicklists[7].list);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle getPicklistsSuccess with partial lists', () => {
      const partialPicklists = [
        { listName: 'locationRegion', list: [{ key: 'NA', value: 'North America' }] },
        { listName: 'country', list: [{ key: 'US', value: 'United States' }] },
      ];
      const action = DataAccessActions.getPicklistsSuccess({ lists: partialPicklists });
      const result = dataAccessReducer(initialState, action);

      expect(result.locationRegionPicklist).toEqual(partialPicklists[0].list);
      expect(result.countryPicklist).toEqual(partialPicklists[1].list);
      expect(result.projectTypePicklist).toEqual([]);
      expect(result.buildingTypePicklist).toEqual([]);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle getPicklistsSuccess with empty lists array', () => {
      const action = DataAccessActions.getPicklistsSuccess({ lists: [] });
      const result = dataAccessReducer(initialState, action);

      expect(result.locationRegionPicklist).toEqual([]);
      expect(result.projectTypePicklist).toEqual([]);
      expect(result.projectSortPicklist).toEqual([]);
      expect(result.buildingTypePicklist).toEqual([]);
      expect(result.materialOptionPicklist).toEqual([]);
      expect(result.materialTypePicklist).toEqual([]);
      expect(result.countryPicklist).toEqual([]);
      expect(result.contractTypePicklist).toEqual([]);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle getPicklistsFailure', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getPicklistsFailure({ error: mockError });
      const result = dataAccessReducer(loadingState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toEqual(mockError);
    });
  });

  describe('getSampleStrings actions', () => {
    it('should handle getSampleStringsSuccess', () => {
      const action = DataAccessActions.getSampleStringsSuccess({ strings: mockStrings });
      const result = dataAccessReducer(initialState, action);

      expect(result.sampleStrings).toEqual(mockStrings);
      expect(result.error).toBeNull();
    });

    it('should handle getSampleStringsFailure', () => {
      const action = DataAccessActions.getSampleStringsFailure({ error: mockError });
      const result = dataAccessReducer(initialState, action);

      expect(result.error).toEqual(mockError);
    });
  });

  describe('getProjects actions', () => {
    it('should set loading to true on getProjects', () => {
      const action = DataAccessActions.getProjects({ page: 1, pageSize: 10 });
      const result = dataAccessReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle getProjectsSuccess', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getProjectsSuccess({
        projects: mockProjects,
        totalCount: 1,
        totalActiveProjects: 1,
        totalAvgCompletion: 50,
      });
      const result = dataAccessReducer(loadingState, action);

      expect(result.projects).toEqual(mockProjects);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle getProjectsFailure', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getProjectsFailure({ error: mockError });
      const result = dataAccessReducer(loadingState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toEqual(mockError);
    });
  });

  describe('getUsers actions', () => {
    it('should set loading to true on getUsers', () => {
      const action = DataAccessActions.getUsers();
      const result = dataAccessReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle getUsersSuccess', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getUsersSuccess({ users: mockUsers });
      const result = dataAccessReducer(loadingState, action);

      expect(result.users).toEqual(mockUsers);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle getUsersFailure', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getUsersFailure({ error: mockError });
      const result = dataAccessReducer(loadingState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toEqual(mockError);
    });
  });

  describe('getTasks actions', () => {
    it('should set loading to true on getTasks', () => {
      const action = DataAccessActions.getTasks();
      const result = dataAccessReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle getTasksSuccess', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getTasksSuccess({ tasks: mockTasks });
      const result = dataAccessReducer(loadingState, action);

      expect(result.tasks).toEqual(mockTasks);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle getTasksFailure', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.getTasksFailure({ error: mockError });
      const result = dataAccessReducer(loadingState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toEqual(mockError);
    });
  });

  describe('createProject actions', () => {
    it('should set loading to true on createProject', () => {
      const action = DataAccessActions.createProject({
        project: { name: 'New Project', location: 'North America' },
      });
      const result = dataAccessReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle createProjectSuccess and add project to state', () => {
      const existingState: DataAccessState = {
        ...initialState,
        loading: true,
        projects: mockProjects,
      };
      const newProject: Project = {
        ...mockProjects[0],
        id: 'PROJ-002',
        name: 'New Project',
      };
      const action = DataAccessActions.createProjectSuccess({ project: newProject });
      const result = dataAccessReducer(existingState, action);

      expect(result.projects).toHaveLength(2);
      expect(result.projects).toContain(newProject);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle createProjectFailure', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
      };
      const action = DataAccessActions.createProjectFailure({ error: mockError });
      const result = dataAccessReducer(loadingState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toEqual(mockError);
    });
  });

  describe('deleteProject actions', () => {
    it('should set loading to true on deleteProject', () => {
      const action = DataAccessActions.deleteProject({ project: mockProjects[0] });
      const result = dataAccessReducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should handle deleteProjectSuccess and remove project from state', () => {
      const projectToDelete = mockProjects[0];
      const secondProject: Project = {
        ...mockProjects[0],
        id: 'PROJ-002',
        name: 'Second Project',
      };
      const existingState: DataAccessState = {
        ...initialState,
        loading: true,
        projects: [projectToDelete, secondProject],
      };
      const action = DataAccessActions.deleteProjectSuccess({ project: projectToDelete });
      const result = dataAccessReducer(existingState, action);

      expect(result.projects).toHaveLength(1);
      expect(result.projects).not.toContain(projectToDelete);
      expect(result.projects).toContain(secondProject);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle deleteProjectSuccess when deleting last project', () => {
      const existingState: DataAccessState = {
        ...initialState,
        loading: true,
        projects: mockProjects,
      };
      const action = DataAccessActions.deleteProjectSuccess({ project: mockProjects[0] });
      const result = dataAccessReducer(existingState, action);

      expect(result.projects).toHaveLength(0);
      expect(result.projects).toEqual([]);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle deleteProjectSuccess when project does not exist in state', () => {
      const nonExistentProject: Project = {
        ...mockProjects[0],
        id: 'PROJ-999',
        name: 'Non-existent Project',
      };
      const existingState: DataAccessState = {
        ...initialState,
        loading: true,
        projects: mockProjects,
      };
      const action = DataAccessActions.deleteProjectSuccess({ project: nonExistentProject });
      const result = dataAccessReducer(existingState, action);

      expect(result.projects).toHaveLength(1);
      expect(result.projects).toEqual(mockProjects);
      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
    });

    it('should handle deleteProjectFailure', () => {
      const loadingState: DataAccessState = {
        ...initialState,
        loading: true,
        projects: mockProjects,
      };
      const action = DataAccessActions.deleteProjectFailure({ error: mockError });
      const result = dataAccessReducer(loadingState, action);

      expect(result.projects).toEqual(mockProjects);
      expect(result.loading).toBe(false);
      expect(result.error).toEqual(mockError);
    });

    it('should not mutate existing projects array on deleteProjectSuccess', () => {
      const existingState: DataAccessState = {
        ...initialState,
        loading: true,
        projects: mockProjects,
      };
      const originalProjects = existingState.projects;
      const action = DataAccessActions.deleteProjectSuccess({ project: mockProjects[0] });
      const result = dataAccessReducer(existingState, action);

      expect(result.projects).not.toBe(originalProjects);
      expect(existingState.projects).toEqual(mockProjects);
    });
  });

  describe('state immutability', () => {
    it('should not mutate the previous state', () => {
      const action = DataAccessActions.getProjectsSuccess({
        projects: mockProjects,
        totalCount: 1,
        totalActiveProjects: 1,
        totalAvgCompletion: 50,
      });
      const result = dataAccessReducer(initialState, action);

      expect(result).not.toBe(initialState);
      expect(initialState.projects).toEqual([]);
      expect(result.projects).toEqual(mockProjects);
    });
  });
});
