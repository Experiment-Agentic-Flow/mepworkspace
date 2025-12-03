import { sampleQuery } from './selectors';
import { DataAccessState, FABUI_FEATURE_KEY } from './reducer';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';

describe('DataAccess Selectors', () => {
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
  const mockError = { message: 'Test error' };

  const mockDataAccessState: DataAccessState = {
    sampleStrings: mockStrings,
    projects: mockProjects,
    users: mockUsers,
    tasks: mockTasks,
    loading: true,
    error: mockError,
  };

  const mockState = {
    [FABUI_FEATURE_KEY]: mockDataAccessState,
  };

  describe('getSampleStrings', () => {
    it('should select sample strings', () => {
      const result = sampleQuery.getSampleStrings(mockState);
      expect(result).toEqual(mockStrings);
    });

    it('should return empty array when no strings', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: {
          ...mockDataAccessState,
          sampleStrings: [],
        },
      };
      const result = sampleQuery.getSampleStrings(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getProjects', () => {
    it('should select projects', () => {
      const result = sampleQuery.getProjects(mockState);
      expect(result).toEqual(mockProjects);
    });

    it('should return empty array when no projects', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: {
          ...mockDataAccessState,
          projects: [],
        },
      };
      const result = sampleQuery.getProjects(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getUsers', () => {
    it('should select users', () => {
      const result = sampleQuery.getUsers(mockState);
      expect(result).toEqual(mockUsers);
    });

    it('should return empty array when no users', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: {
          ...mockDataAccessState,
          users: [],
        },
      };
      const result = sampleQuery.getUsers(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getTasks', () => {
    it('should select tasks', () => {
      const result = sampleQuery.getTasks(mockState);
      expect(result).toEqual(mockTasks);
    });

    it('should return empty array when no tasks', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: {
          ...mockDataAccessState,
          tasks: [],
        },
      };
      const result = sampleQuery.getTasks(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getLoading', () => {
    it('should select loading state as true', () => {
      const result = sampleQuery.getLoading(mockState);
      expect(result).toBe(true);
    });

    it('should select loading state as false', () => {
      const notLoadingState = {
        [FABUI_FEATURE_KEY]: {
          ...mockDataAccessState,
          loading: false,
        },
      };
      const result = sampleQuery.getLoading(notLoadingState);
      expect(result).toBe(false);
    });
  });

  describe('getError', () => {
    it('should select error', () => {
      const result = sampleQuery.getError(mockState);
      expect(result).toEqual(mockError);
    });

    it('should return null when no error', () => {
      const noErrorState = {
        [FABUI_FEATURE_KEY]: {
          ...mockDataAccessState,
          error: null,
        },
      };
      const result = sampleQuery.getError(noErrorState);
      expect(result).toBeNull();
    });
  });

  describe('selector composition', () => {
    it('should work with multiple selectors', () => {
      const strings = sampleQuery.getSampleStrings(mockState);
      const projects = sampleQuery.getProjects(mockState);
      const loading = sampleQuery.getLoading(mockState);
      const error = sampleQuery.getError(mockState);

      expect(strings).toEqual(mockStrings);
      expect(projects).toEqual(mockProjects);
      expect(loading).toBe(true);
      expect(error).toEqual(mockError);
    });
  });
});
