import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import * as CustomPropertiesActions from './custom-properties.actions';
import {
  CustomPropertiesState,
  customPropertiesReducer,
  initialCustomPropertiesState,
} from './custom-properties.reducer';

describe('customPropertiesReducer', () => {
  let state: CustomPropertiesState;

  beforeEach(() => {
    state = { ...initialCustomPropertiesState };
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = customPropertiesReducer(state, action);
      expect(result).toBe(state);
    });
  });

  describe('loadCustomPropertiesSuccess', () => {
    it('should replace customProperties with the loaded list', () => {
      const customProperties: PsetDefinition[] = [
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: 'Custom', propertyType: 1 as any, activatedDate: new Date() },
      ];

      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties, isStorageCreated: true })
      );

      expect(result.customProperties).toEqual(customProperties);
    });

    it('should replace existing customProperties with the new list', () => {
      const initial: PsetDefinition[] = [
        { id: 'old-cp', propertyName: 'Old', pSetName: 'Old', propertyType: 1 as any },
      ];
      state = { customProperties: initial, isStorageCreated: false };

      const newProperties: PsetDefinition[] = [
        { id: 'new-cp', propertyName: 'New', pSetName: 'New', propertyType: 1 as any },
      ];

      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties: newProperties, isStorageCreated: true })
      );

      expect(result.customProperties).toEqual(newProperties);
    });
  });

  describe('loadCustomPropertiesFailure', () => {
    it('should reset customProperties to empty array on failure', () => {
      state = {
        customProperties: [
          { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: 'Custom', propertyType: 1 as any },
        ],
        isStorageCreated: true,
      };

      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.loadCustomPropertiesFailure({ error: 'fetch failed' })
      );

      expect(result.customProperties).toEqual([]);
    });
  });

  describe('loadCustomPropertiesSuccess', () => {
    it('should set isStorageCreated to true when isStorageCreated is true', () => {
      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties: [], isStorageCreated: true })
      );
      expect(result.isStorageCreated).toBe(true);
    });

    it('should set isStorageCreated to false when isStorageCreated is false (404 — storage not yet created)', () => {
      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties: [], isStorageCreated: false })
      );
      expect(result.isStorageCreated).toBe(false);
    });
  });

  describe('loadCustomPropertiesFailure', () => {
    it('should set isStorageCreated to false', () => {
      state = { customProperties: [], isStorageCreated: true };

      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.loadCustomPropertiesFailure({ error: 'error' })
      );

      expect(result.isStorageCreated).toBe(false);
    });
  });

  describe('saveCustomPropertiesSuccess', () => {
    it('should replace customProperties with the saved list', () => {
      const customProperties: PsetDefinition[] = [
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: 'Custom', propertyType: 1 as any },
      ];

      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.saveCustomPropertiesSuccess({ customProperties })
      );

      expect(result.customProperties).toEqual(customProperties);
    });

    it('should set isStorageCreated to true', () => {
      const result = customPropertiesReducer(
        state,
        CustomPropertiesActions.saveCustomPropertiesSuccess({ customProperties: [] })
      );

      expect(result.isStorageCreated).toBe(true);
    });
  });

  describe('initialState', () => {
    it('should have an empty customProperties array', () => {
      expect(initialCustomPropertiesState.customProperties).toEqual([]);
    });

    it('should have isStorageCreated set to false', () => {
      expect(initialCustomPropertiesState.isStorageCreated).toBe(false);
    });
  });
});
