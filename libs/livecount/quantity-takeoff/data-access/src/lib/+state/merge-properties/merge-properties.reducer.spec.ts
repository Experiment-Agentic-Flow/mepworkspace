import { MergePropertiesDetail, MergePropertiesSourceType } from '@hcworkspace/livecount/quantity-takeoff/model';
import * as MergePropertiesActions from './merge-properties.actions';
import { MergePropertiesState, mergePropertiesReducer, initialMergePropertiesState } from './merge-properties.reducer';

describe('mergePropertiesReducer', () => {
  let state: MergePropertiesState;

  const mockMergedProperty: MergePropertiesDetail = {
    id: 'mp-001',
    jobId: 'job-123',
    name: 'Combined Length',
    isActive: true,
    dataType: 'Length',
    activatedDate: new Date('2026-01-15'),
    sources: [
      {
        id: 'src-1',
        modelId: 'model-1',
        propertySetName: 'Dimensions',
        propName: 'Length',
        sourceType: MergePropertiesSourceType.Model3D,
        order: 0,
      },
    ],
  };

  beforeEach(() => {
    state = { ...initialMergePropertiesState };
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = mergePropertiesReducer(state, action);
      expect(result).toBe(state);
    });
  });

  describe('loadMergedPropertiesSuccess', () => {
    it('should replace mergedProperties with the loaded list', () => {
      const mergedProperties: MergePropertiesDetail[] = [mockMergedProperty];

      const result = mergePropertiesReducer(
        state,
        MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties })
      );

      expect(result.mergedProperties).toEqual(mergedProperties);
    });

    it('should replace existing mergedProperties with the new list', () => {
      state = { mergedProperties: [mockMergedProperty] };

      const newProperties: MergePropertiesDetail[] = [{ ...mockMergedProperty, id: 'mp-002', name: 'Combined Area' }];

      const result = mergePropertiesReducer(
        state,
        MergePropertiesActions.loadMergedPropertiesSuccess({ mergedProperties: newProperties })
      );

      expect(result.mergedProperties).toEqual(newProperties);
    });
  });

  describe('loadMergedPropertiesFailure', () => {
    it('should reset mergedProperties to empty array on failure', () => {
      state = { mergedProperties: [mockMergedProperty] };

      const result = mergePropertiesReducer(
        state,
        MergePropertiesActions.loadMergedPropertiesFailure({ error: 'fetch failed' })
      );

      expect(result.mergedProperties).toEqual([]);
    });
  });

  describe('saveMergedPropertySuccess', () => {
    it('should append the saved merged property to the existing list', () => {
      state = { mergedProperties: [mockMergedProperty] };

      const newProperty: MergePropertiesDetail = {
        ...mockMergedProperty,
        id: 'mp-002',
        name: 'Combined Area',
      };

      const result = mergePropertiesReducer(
        state,
        MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: newProperty })
      );

      expect(result.mergedProperties).toEqual([mockMergedProperty, newProperty]);
    });

    it('should add the first merged property to an empty list', () => {
      const result = mergePropertiesReducer(
        state,
        MergePropertiesActions.saveMergedPropertySuccess({ mergedProperty: mockMergedProperty })
      );

      expect(result.mergedProperties).toEqual([mockMergedProperty]);
    });
  });
});
