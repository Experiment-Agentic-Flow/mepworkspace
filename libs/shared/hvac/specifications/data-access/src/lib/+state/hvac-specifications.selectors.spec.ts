import { using } from 'jasmine-test-cases';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model';

describe('Hvac specifications Selectors', () => {
  describe('getSelectedShopId', () => {
    using
      .cases(['DummyShopId1', 'DummyShopId2'])
      .it('should return the selected shop id', (expectedResult) => {
        const storeState = {
          "hvac-specifications": {
            selectedShopId: expectedResult
          }
        };
        const result : string = hvacSpecificationsQuery.getSelectedShopId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getShops', () => {
    it('should return the shops', () => {
      const expectedResult: Shop[] = [
        { "shopId": "shop1Id", "name": "Shop 1" },
        { "shopId": "shop2Id", "name": "Shop 2" },
      ];
      const storeState = {
        "hvac-specifications": {
          shops: expectedResult
        }
      };
      const result = hvacSpecificationsQuery.getShops(storeState);
      expect(result).toEqual(expectedResult);
    });
  });
});
