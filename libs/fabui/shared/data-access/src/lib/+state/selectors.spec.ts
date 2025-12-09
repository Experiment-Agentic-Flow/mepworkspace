import { DataAccessState, FABUI_FEATURE_KEY } from './reducer';
import { fabQuery } from './selectors';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';

describe('FabUI Selectors', () => {
  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Project 1',
      startDate: '2024-01-01',
      location: 'Location 1',
      status: 'in-progress' as any,
      priority: 'high' as any,
      description: 'Description 1',
      materialType: 'steel',
      budget: 100000,
      spent: 50000,
      estimatedCompletion: '2024-12-31',
      completion: 50,
      teamSize: 5,
    } as Project,
    {
      id: '2',
      name: 'Project 2',
      startDate: '2024-02-01',
      location: 'Location 2',
      status: 'pending' as any,
      priority: 'medium' as any,
      description: 'Description 2',
      materialType: 'piping',
      budget: 200000,
      spent: 25000,
      estimatedCompletion: '2024-11-30',
      completion: 12,
      teamSize: 8,
    } as Project,
  ];

  const mockUsers: User[] = [
    { id: '1', name: 'User 1', email: 'user1@example.com' },
    { id: '2', name: 'User 2', email: 'user2@example.com' },
  ];

  const mockTasks: Task[] = [
    {
      id: '1',
      name: 'Task 1',
      workPackageId: 'wp1',
      status: 'Todo',
      priority: 'High',
      assignedTo: 'user1',
      dueDate: '2024-03-01',
      description: 'Task 1 description',
      estimatedHours: 8,
      actualHours: 0,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    },
    {
      id: '2',
      name: 'Task 2',
      workPackageId: 'wp1',
      status: 'Done',
      priority: 'Medium',
      assignedTo: 'user2',
      dueDate: '2024-03-15',
      completedDate: '2024-03-14',
      description: 'Task 2 description',
      estimatedHours: 12,
      actualHours: 10,
      createdAt: '2024-01-01',
      updatedAt: '2024-03-14',
    },
  ];

  const mockSampleStrings = ['string1', 'string2', 'string3'];

  const mockError = new Error('Test error');

  const initialState: DataAccessState = {
    sampleStrings: [],
    projects: [],
    users: [],
    tasks: [],
    loading: false,
    error: null,
  };

  const populatedState: DataAccessState = {
    sampleStrings: mockSampleStrings,
    projects: mockProjects,
    users: mockUsers,
    tasks: mockTasks,
    loading: true,
    error: mockError,
  };

  describe('getSampleStrings', () => {
    it('should return empty array when state is initial', () => {
      const result = fabQuery.getSampleStrings.projector(initialState);
      expect(result).toEqual([]);
    });

    it('should return sample strings from state', () => {
      const result = fabQuery.getSampleStrings.projector(populatedState);
      expect(result).toEqual(mockSampleStrings);
    });

    it('should return the same reference if state has not changed', () => {
      const result1 = fabQuery.getSampleStrings.projector(populatedState);
      const result2 = fabQuery.getSampleStrings.projector(populatedState);
      expect(result1).toBe(result2);
    });
  });

  describe('getProjects', () => {
    it('should return empty array when state is initial', () => {
      const result = fabQuery.getProjects.projector(initialState);
      expect(result).toEqual([]);
    });

    it('should return projects from state', () => {
      const result = fabQuery.getProjects.projector(populatedState);
      expect(result).toEqual(mockProjects);
    });

    it('should return all project properties correctly', () => {
      const result = fabQuery.getProjects.projector(populatedState);
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        id: '1',
        name: 'Project 1',
        location: 'Location 1',
        materialType: 'steel',
      });
    });
  });

  describe('getUsers', () => {
    it('should return empty array when state is initial', () => {
      const result = fabQuery.getUsers.projector(initialState);
      expect(result).toEqual([]);
    });

    it('should return users from state', () => {
      const result = fabQuery.getUsers.projector(populatedState);
      expect(result).toEqual(mockUsers);
    });

    it('should return all user properties correctly', () => {
      const result = fabQuery.getUsers.projector(populatedState);
      expect(result).toHaveLength(2);
      expect(result[1]).toMatchObject({
        id: '2',
        name: 'User 2',
        email: 'user2@example.com',
      });
    });
  });

  describe('getTasks', () => {
    it('should return empty array when state is initial', () => {
      const result = fabQuery.getTasks.projector(initialState);
      expect(result).toEqual([]);
    });

    it('should return tasks from state', () => {
      const result = fabQuery.getTasks.projector(populatedState);
      expect(result).toEqual(mockTasks);
    });

    it('should return tasks with correct status', () => {
      const result = fabQuery.getTasks.projector(populatedState);
      expect(result).toHaveLength(2);
      expect(result[0].status).toBe('Todo');
      expect(result[1].status).toBe('Done');
    });
  });

  describe('getLoading', () => {
    it('should return false when state is initial', () => {
      const result = fabQuery.getLoading.projector(initialState);
      expect(result).toBe(false);
    });

    it('should return loading state as true', () => {
      const result = fabQuery.getLoading.projector(populatedState);
      expect(result).toBe(true);
    });

    it('should return loading state as false', () => {
      const stateWithLoadingFalse: DataAccessState = {
        ...populatedState,
        loading: false,
      };
      const result = fabQuery.getLoading.projector(stateWithLoadingFalse);
      expect(result).toBe(false);
    });
  });

  describe('getError', () => {
    it('should return null when state is initial', () => {
      const result = fabQuery.getError.projector(initialState);
      expect(result).toBeNull();
    });

    it('should return error from state', () => {
      const result = fabQuery.getError.projector(populatedState);
      expect(result).toEqual(mockError);
    });

    it('should return error message when error exists', () => {
      const result = fabQuery.getError.projector(populatedState);
      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('Test error');
    });

    it('should return null when error is cleared', () => {
      const stateWithNoError: DataAccessState = {
        ...populatedState,
        error: null,
      };
      const result = fabQuery.getError.projector(stateWithNoError);
      expect(result).toBeNull();
    });
  });

  describe('Selector integration', () => {
    it('should export all selectors in fabQuery object', () => {
      expect(fabQuery.getSampleStrings).toBeDefined();
      expect(fabQuery.getProjects).toBeDefined();
      expect(fabQuery.getUsers).toBeDefined();
      expect(fabQuery.getTasks).toBeDefined();
      expect(fabQuery.getLoading).toBeDefined();
      expect(fabQuery.getError).toBeDefined();
    });

    it('should handle state updates correctly across selectors', () => {
      const projects = fabQuery.getProjects.projector(populatedState);
      const loading = fabQuery.getLoading.projector(populatedState);
      const error = fabQuery.getError.projector(populatedState);

      expect(projects).toHaveLength(2);
      expect(loading).toBe(true);
      expect(error).toEqual(mockError);
    });
  });
});
