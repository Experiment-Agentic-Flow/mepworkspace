import { using } from 'jasmine-test-cases';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { Gauge, Metal } from '@hcworkspace/shared/hvac/standards/model';

describe('Hvac standards Selectors', () => {
  describe('getSelectedShopId', () => {
    using
      .cases(['DummyShopId1', 'DummyShopId2'])
      .it('should return the selected shop id', (expectedResult) => {
        const storeState = {
          'hvac-standards': {
            selectedShopId: expectedResult
          }
        };
        const result : string = hvacStandardsQuery.getSelectedShopId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getSelectedMaterialId', () => {
    using
      .cases(['MaterialId1', 'MaterialId2'])
      .it('should return the selected material id', (expectedResult) => {
        const storeState = {
          'hvac-standards': {
            selectedMaterialId: expectedResult
          }
        };
        const result : string = hvacStandardsQuery.getSelectedMaterialId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getGauges', () => {
    it('should return the gauges', () => {
      const gauges : Gauge[] = [
        { 'gaugeId': 'gauge1Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      ];
      const storeState = {
        'hvac-standards': {
          gauges: gauges
        }
      };
      const result = hvacStandardsQuery.getGauges(storeState);
      expect(result).toEqual(gauges);
    });
  });

  describe('getMetals', () => {
    it('should return the metals', () => {
      const metals: Metal[] = [
        { metalId: 'metalId1', name: 'Metal 1'},
        { metalId: 'metalId2', name: 'Metal 2'},
      ];
      const storeState = {
        'hvac-standards': {
          metals: metals
        }
      };
      const result = hvacStandardsQuery.getMetals(storeState);
      expect(result).toEqual(metals);
    });
  });
});
