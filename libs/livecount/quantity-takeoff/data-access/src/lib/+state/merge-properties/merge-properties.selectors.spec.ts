import { MergePropertiesDetail, MergePropertiesSourceType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MERGE_PROPERTIES_FEATURE_KEY } from './merge-properties.reducer';
import * as mergePropertiesQuery from './merge-properties.selectors';
import { MergePropertiesState, initialMergePropertiesState } from './merge-properties.reducer';

describe('mergeProperties Selectors', () => {
  let storeState: { [MERGE_PROPERTIES_FEATURE_KEY]: MergePropertiesState };
  let mergePropertiesState: MergePropertiesState;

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
    mergePropertiesState = { ...initialMergePropertiesState };
    storeState = {
      [MERGE_PROPERTIES_FEATURE_KEY]: mergePropertiesState,
    };
  });

  describe('getMergePropertiesState', () => {
    it('should return the mergeProperties feature state', () => {
      const result = mergePropertiesQuery.getMergePropertiesState(storeState);
      expect(result).toEqual(mergePropertiesState);
    });
  });

  describe('getMergedProperties', () => {
    it('should return an empty array when there are no merged properties', () => {
      const result = mergePropertiesQuery.getMergedProperties(storeState);
      expect(result).toEqual([]);
    });

    it('should return the mergedProperties list from state', () => {
      const mergedProperties: MergePropertiesDetail[] = [
        mockMergedProperty,
        { ...mockMergedProperty, id: 'mp-002', name: 'Combined Area' },
      ];
      mergePropertiesState.mergedProperties = mergedProperties;

      const result = mergePropertiesQuery.getMergedProperties(storeState);

      expect(result).toEqual(mergedProperties);
    });
  });
});
