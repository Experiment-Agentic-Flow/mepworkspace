import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CUSTOM_PROPERTIES_FEATURE_KEY } from './custom-properties.selectors';
import * as customPropertiesQuery from './custom-properties.selectors';
import { CustomPropertiesState, initialCustomPropertiesState } from './custom-properties.reducer';

describe('customProperties Selectors', () => {
  let storeState: { [CUSTOM_PROPERTIES_FEATURE_KEY]: CustomPropertiesState };
  let customPropertiesState: CustomPropertiesState;

  beforeEach(() => {
    customPropertiesState = { ...initialCustomPropertiesState };
    storeState = {
      [CUSTOM_PROPERTIES_FEATURE_KEY]: customPropertiesState,
    };
  });

  describe('getCustomPropertiesState', () => {
    it('should return the customProperties feature state', () => {
      const result = customPropertiesQuery.getCustomPropertiesState(storeState);
      expect(result).toEqual(customPropertiesState);
    });
  });

  describe('getCustomProperties', () => {
    it('should return an empty array when there are no custom properties', () => {
      const result = customPropertiesQuery.getCustomProperties(storeState);
      expect(result).toEqual([]);
    });

    it('should return the customProperties list from state', () => {
      const customProperties: PsetDefinition[] = [
        {
          id: 'cp-001',
          propertyName: 'Wall Thickness',
          pSetName: 'Custom',
          propertyType: 1 as any,
          activatedDate: new Date(),
        },
        { id: 'cp-002', propertyName: 'Pipe Diameter', pSetName: 'Dimensions', propertyType: 1 as any },
      ];
      customPropertiesState.customProperties = customProperties;

      const result = customPropertiesQuery.getCustomProperties(storeState);

      expect(result).toEqual(customProperties);
    });
  });

  describe('getIsStorageCreated', () => {
    it('should return false when isStorageCreated is false', () => {
      customPropertiesState.isStorageCreated = false;

      const result = customPropertiesQuery.getIsStorageCreated(storeState);

      expect(result).toBe(false);
    });

    it('should return true when isStorageCreated is true', () => {
      customPropertiesState.isStorageCreated = true;

      const result = customPropertiesQuery.getIsStorageCreated(storeState);

      expect(result).toBe(true);
    });
  });
});
