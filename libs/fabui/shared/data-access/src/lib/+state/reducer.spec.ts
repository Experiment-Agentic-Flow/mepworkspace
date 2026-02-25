import * as DataAccessActions from './actions';
import { dataAccessReducer, DataAccessState, initialState } from './reducer';

describe('DataAccessReducer', () => {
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
      { listName: 'priority', list: [{ key: 'HIGH', value: 'High' }] },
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
      expect(result.prioirityPicklist).toEqual(mockPicklists[8].list);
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
      expect(result.prioirityPicklist).toEqual([]);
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
});
