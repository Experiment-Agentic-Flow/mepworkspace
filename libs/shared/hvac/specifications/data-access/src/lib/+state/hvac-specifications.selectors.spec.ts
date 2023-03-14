import { using } from 'jasmine-test-cases';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { Metal } from '@hcworkspace/shared/hvac/specifications/model';

describe('Hvac specifications Selectors', () => {
  describe('getSelectedShopId', () => {
    using
      .cases(['DummyShopId1', 'DummyShopId2'])
      .it('should return the selected shop id', (expectedResult) => {
        const storeState = {
          'hvac-specifications': {
            selectedShopId: expectedResult
          }
        };
        const result : string = hvacSpecificationsQuery.getSelectedShopId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getSelectedMaterialId', () => {
    using
      .cases(['MaterialId1', 'MaterialId2'])
      .it('should return the selected material id', (expectedResult) => {
        const storeState = {
          'hvac-specifications': {
            selectedMaterialId: expectedResult
          }
        };
        const result : string = hvacSpecificationsQuery.getSelectedMaterialId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getMetals', () => {
    it('should return the metals', () => {
      const metals: Metal[] = [
        { metalId: 'metalId1', name: 'Metal 1'},
        { metalId: 'metalId2', name: 'Metal 2'},
      ];
      const storeState = {
        'hvac-specifications': {
          metals: metals
        }
      };
      const result = hvacSpecificationsQuery.getMetals(storeState);
      expect(result).toEqual(metals);
    });
  });
});
