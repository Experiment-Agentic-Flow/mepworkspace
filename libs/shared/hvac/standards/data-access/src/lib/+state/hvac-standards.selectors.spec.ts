import { using } from 'jasmine-test-cases';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { Gauge, Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';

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
        const result: string = hvacStandardsQuery.getSelectedShopId(storeState);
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
        const result: string = hvacStandardsQuery.getSelectedMaterialId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getSelectedStandardId', () => {
    using
      .cases(['StandardId1', 'StandardId2'])
      .it('should return the selected standard id', (expectedResult) => {
        const storeState = {
          'hvac-standards': {
            selectedStandardId: expectedResult
          }
        };
        const result: string = hvacStandardsQuery.getSelectedStandardId(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('getGauges', () => {
    it('should return the gauges', () => {
      const gauges: Gauge[] = [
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
        { metalId: 'metalId1', name: 'Metal 1' },
        { metalId: 'metalId2', name: 'Metal 2' },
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

  describe('getStandards', () => {
    it('should return the standards', () => {
      const standards: Standard[] = [
        { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1', pressureClasses: [{name: 'pressureClass1'}] },
        { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2', pressureClasses: [{name: 'pressureClass2'}] },
      ];
      const storeState = {
        'hvac-standards': {
          standards: standards
        }
      };
      const result = hvacStandardsQuery.getStandards(storeState);
      expect(result).toEqual(standards);
    });
  });
});
