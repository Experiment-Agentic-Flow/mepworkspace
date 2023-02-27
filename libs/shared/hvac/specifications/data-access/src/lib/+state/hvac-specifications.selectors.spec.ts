import { using } from 'jasmine-test-cases';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';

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
});
