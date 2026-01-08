import { KeyValue } from '@angular/common';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { DataAccessState, FABUI_FEATURE_KEY } from './reducer';
import { fabQuery } from './selectors';

describe('FabUI Data Access Selectors', () => {
  const mockLocationRegionPicklist: KeyValue<string, string>[] = [
    { key: 'US', value: 'United States' },
    { key: 'CA', value: 'Canada' },
  ];

  const mockProjectTypePicklist: KeyValue<string, string>[] = [
    { key: 'commercial', value: 'Commercial' },
    { key: 'residential', value: 'Residential' },
  ];

  const mockProjectSortPicklist: KeyValue<string, string>[] = [
    { key: 'name', value: 'Name' },
    { key: 'date', value: 'Date' },
  ];

  const mockBuildingTypePicklist: KeyValue<string, string>[] = [
    { key: 'office', value: 'Office' },
    { key: 'hospital', value: 'Hospital' },
  ];

  const mockMaterialOptionPicklist: KeyValue<string, string>[] = [
    { key: 'copper', value: 'Copper' },
    { key: 'steel', value: 'Steel' },
  ];

  const mockMaterialTypePicklist: KeyValue<string, string>[] = [
    { key: 'pipe', value: 'Pipe' },
    { key: 'duct', value: 'Duct' },
  ];

  const mockCountryPicklist: KeyValue<string, string>[] = [
    { key: 'us', value: 'United States' },
    { key: 'mx', value: 'Mexico' },
  ];

  const mockContractTypePicklist: KeyValue<string, string>[] = [
    { key: 'fixed', value: 'Fixed Price' },
    { key: 'time', value: 'Time and Materials' },
  ];

  const mockSampleStrings: string[] = ['sample1', 'sample2', 'sample3'];

  const mockProjects: Project[] = [{ id: 1, name: 'Project 1' } as Project, { id: 2, name: 'Project 2' } as Project];

  const mockUsers: User[] = [{ id: 1, name: 'User 1' } as User, { id: 2, name: 'User 2' } as User];

  const mockTasks: Task[] = [{ id: 1, title: 'Task 1' } as Task, { id: 2, title: 'Task 2' } as Task];

  const mockState: DataAccessState = {
    locationRegionPicklist: mockLocationRegionPicklist,
    projectTypePicklist: mockProjectTypePicklist,
    projectSortPicklist: mockProjectSortPicklist,
    buildingTypePicklist: mockBuildingTypePicklist,
    materialOptionPicklist: mockMaterialOptionPicklist,
    materialTypePicklist: mockMaterialTypePicklist,
    countryPicklist: mockCountryPicklist,
    contractTypePicklist: mockContractTypePicklist,
    loading: false,
    error: null,
    sampleStrings: mockSampleStrings,
    projects: mockProjects,
    totalProjectCount: 100,
    totalActiveProjects: 25,
    totalAvgCompletion: 75.5,
    users: mockUsers,
    tasks: mockTasks,
  };

  const mockRootState = {
    [FABUI_FEATURE_KEY]: mockState,
  };

  describe('getLocationRegionPicklist', () => {
    it('should select the location region picklist', () => {
      const result = fabQuery.getLocationRegionPicklist(mockRootState);
      expect(result).toEqual(mockLocationRegionPicklist);
    });

    it('should return empty array when location region picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, locationRegionPicklist: [] },
      };
      const result = fabQuery.getLocationRegionPicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getProjectTypePicklist', () => {
    it('should select the project type picklist', () => {
      const result = fabQuery.getProjectTypePicklist(mockRootState);
      expect(result).toEqual(mockProjectTypePicklist);
    });

    it('should return empty array when project type picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, projectTypePicklist: [] },
      };
      const result = fabQuery.getProjectTypePicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getProjectSortPicklist', () => {
    it('should select the project sort picklist', () => {
      const result = fabQuery.getProjectSortPicklist(mockRootState);
      expect(result).toEqual(mockProjectSortPicklist);
    });

    it('should return empty array when project sort picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, projectSortPicklist: [] },
      };
      const result = fabQuery.getProjectSortPicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getBuildingTypePicklist', () => {
    it('should select the building type picklist', () => {
      const result = fabQuery.getBuildingTypePicklist(mockRootState);
      expect(result).toEqual(mockBuildingTypePicklist);
    });

    it('should return empty array when building type picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, buildingTypePicklist: [] },
      };
      const result = fabQuery.getBuildingTypePicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getMaterialOptionPicklist', () => {
    it('should select the material option picklist', () => {
      const result = fabQuery.getMaterialOptionPicklist(mockRootState);
      expect(result).toEqual(mockMaterialOptionPicklist);
    });

    it('should return empty array when material option picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, materialOptionPicklist: [] },
      };
      const result = fabQuery.getMaterialOptionPicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getMaterialTypePicklist', () => {
    it('should select the material type picklist', () => {
      const result = fabQuery.getMaterialTypePicklist(mockRootState);
      expect(result).toEqual(mockMaterialTypePicklist);
    });

    it('should return empty array when material type picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, materialTypePicklist: [] },
      };
      const result = fabQuery.getMaterialTypePicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getCountryPicklist', () => {
    it('should select the country picklist', () => {
      const result = fabQuery.getCountryPicklist(mockRootState);
      expect(result).toEqual(mockCountryPicklist);
    });

    it('should return empty array when country picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, countryPicklist: [] },
      };
      const result = fabQuery.getCountryPicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getContractTypePicklist', () => {
    it('should select the contract type picklist', () => {
      const result = fabQuery.getContractTypePicklist(mockRootState);
      expect(result).toEqual(mockContractTypePicklist);
    });

    it('should return empty array when contract type picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, contractTypePicklist: [] },
      };
      const result = fabQuery.getContractTypePicklist(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getSampleStrings', () => {
    it('should select the sample strings', () => {
      const result = fabQuery.getSampleStrings(mockRootState);
      expect(result).toEqual(mockSampleStrings);
    });

    it('should return empty array when sample strings is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, sampleStrings: [] },
      };
      const result = fabQuery.getSampleStrings(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getProjects', () => {
    it('should select the projects', () => {
      const result = fabQuery.getProjects(mockRootState);
      expect(result).toEqual(mockProjects);
    });

    it('should return empty array when projects is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, projects: [] },
      };
      const result = fabQuery.getProjects(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getTotalProjectCount', () => {
    it('should select the total project count', () => {
      const result = fabQuery.getTotalProjectCount(mockRootState);
      expect(result).toBe(100);
    });

    it('should return 0 when total project count is 0', () => {
      const zeroState = {
        [FABUI_FEATURE_KEY]: { ...mockState, totalProjectCount: 0 },
      };
      const result = fabQuery.getTotalProjectCount(zeroState);
      expect(result).toBe(0);
    });
  });

  describe('getTotalActiveProjects', () => {
    it('should select the total active projects', () => {
      const result = fabQuery.getTotalActiveProjects(mockRootState);
      expect(result).toBe(25);
    });

    it('should return 0 when total active projects is 0', () => {
      const zeroState = {
        [FABUI_FEATURE_KEY]: { ...mockState, totalActiveProjects: 0 },
      };
      const result = fabQuery.getTotalActiveProjects(zeroState);
      expect(result).toBe(0);
    });
  });

  describe('getTotalAvgCompletion', () => {
    it('should select the total average completion', () => {
      const result = fabQuery.getTotalAvgCompletion(mockRootState);
      expect(result).toBe(75.5);
    });

    it('should return 0 when total average completion is 0', () => {
      const zeroState = {
        [FABUI_FEATURE_KEY]: { ...mockState, totalAvgCompletion: 0 },
      };
      const result = fabQuery.getTotalAvgCompletion(zeroState);
      expect(result).toBe(0);
    });
  });

  describe('getUsers', () => {
    it('should select the users', () => {
      const result = fabQuery.getUsers(mockRootState);
      expect(result).toEqual(mockUsers);
    });

    it('should return empty array when users is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, users: [] },
      };
      const result = fabQuery.getUsers(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getTasks', () => {
    it('should select the tasks', () => {
      const result = fabQuery.getTasks(mockRootState);
      expect(result).toEqual(mockTasks);
    });

    it('should return empty array when tasks is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, tasks: [] },
      };
      const result = fabQuery.getTasks(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('getLoading', () => {
    it('should select the loading state when false', () => {
      const result = fabQuery.getLoading(mockRootState);
      expect(result).toBe(false);
    });

    it('should select the loading state when true', () => {
      const loadingState = {
        [FABUI_FEATURE_KEY]: { ...mockState, loading: true },
      };
      const result = fabQuery.getLoading(loadingState);
      expect(result).toBe(true);
    });
  });

  describe('getError', () => {
    it('should select the error when null', () => {
      const result = fabQuery.getError(mockRootState);
      expect(result).toBeNull();
    });

    it('should select the error when present', () => {
      const errorMessage = 'Test error message';
      const errorState = {
        [FABUI_FEATURE_KEY]: { ...mockState, error: errorMessage },
      };
      const result = fabQuery.getError(errorState);
      expect(result).toBe(errorMessage);
    });

    it('should select the error object when present', () => {
      const errorObject = { message: 'Error occurred', code: 500 };
      const errorState = {
        [FABUI_FEATURE_KEY]: { ...mockState, error: errorObject },
      };
      const result = fabQuery.getError(errorState);
      expect(result).toEqual(errorObject);
    });
  });
});
