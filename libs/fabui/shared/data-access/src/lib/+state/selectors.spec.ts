import { KeyValue } from '@angular/common';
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

  const mockPriorityPicklist: KeyValue<string, string>[] = [
    { key: 'high', value: 'High' },
    { key: 'low', value: 'Low' },
  ];

  const mockState: DataAccessState = {
    locationRegionPicklist: mockLocationRegionPicklist,
    projectTypePicklist: mockProjectTypePicklist,
    projectSortPicklist: mockProjectSortPicklist,
    buildingTypePicklist: mockBuildingTypePicklist,
    materialOptionPicklist: mockMaterialOptionPicklist,
    materialTypePicklist: mockMaterialTypePicklist,
    countryPicklist: mockCountryPicklist,
    contractTypePicklist: mockContractTypePicklist,
    prioirityPicklist: mockPriorityPicklist,
    loading: false,
    error: null,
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

  describe('getPriorityPicklist', () => {
    it('should select the priority picklist', () => {
      const result = fabQuery.getPriorityPicklist(mockRootState);
      expect(result).toEqual(mockPriorityPicklist);
    });

    it('should return empty array when priority picklist is empty', () => {
      const emptyState = {
        [FABUI_FEATURE_KEY]: { ...mockState, prioirityPicklist: [] },
      };
      const result = fabQuery.getPriorityPicklist(emptyState);
      expect(result).toEqual([]);
    });
  });
});
