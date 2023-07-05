import { using } from 'jasmine-test-cases';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { Dimension, Gauge, Material, Shape, Standard } from '@hcworkspace/shared/hvac/standards/model';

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

  describe('getSelectedPressureClassId', () => {
    using
      .cases(['PressureClassId1', 'PressureClassId2'])
      .it('should return the selected pressure class id', (expectedResult) => {
        const storeState = {
          'hvac-standards': {
            selectedPressureClassId: expectedResult
          }
        };
        const result: string = hvacStandardsQuery.getSelectedPressureClassId(storeState);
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
        { 'gaugeId': 'gauge1Id', 'materialId': 'materialId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'materialId': 'materialId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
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

  describe('getMaterials', () => {
    it('should return the materials', () => {
      const materials: Material[] = [
        { materialId: 'materialId1', name: 'Material 1' },
        { materialId: 'materialId2', name: 'Material 2' },
      ];
      const storeState = {
        'hvac-standards': {
          materials: materials
        }
      };
      const result = hvacStandardsQuery.getMaterials(storeState);
      expect(result).toEqual(materials);
    });
  });

  describe('getDimensions', () => {
    it('should return the dimensions', () => {
      const dimensions: Dimension[] = [
        { dimensionId: 'dimensionId1', dimension: 1, gauge: 16, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
        { dimensionId: 'dimensionId2', dimension: 2, gauge: 16, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
      ];
      const storeState = {
        'hvac-standards': {
          dimensions: dimensions
        }
      };
      const result = hvacStandardsQuery.getDimensions(storeState);
      expect(result).toEqual(dimensions);
    });
  });

  describe('getIsSpinnerVisible', () => {
    it('should return isSpinnerVisible', () => {
      const isSpinnerVisible = true;
      const storeState = {
        'hvac-standards': {
          isSpinnerVisible: isSpinnerVisible
        }
      };
      const result = hvacStandardsQuery.getIsSpinnerVisible(storeState);
      expect(result).toEqual(isSpinnerVisible);
    });
  });

  describe('getStandards', () => {
    it('should return the standards', () => {
      const standards: Standard[] = [
        { standardId: 'standardId1', name: 'Standard 1', pressureClasses: [{ name: 'pressureClass 1', pressureClassId: 'pressureClassId1' }] },
        { standardId: 'standardId2', name: 'Standard 2', pressureClasses: [{ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' }] },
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

  describe('getSelectedProjectId', () => {
    it('should return the selected project id', () => {
      const selectedProjectId = 'selectedProjectId';
      const storeState = {
        'hvac-standards': {
          selectedProjectId: selectedProjectId
        }
      };
      const result = hvacStandardsQuery.getSelectedProjectId(storeState);
      expect(result).toEqual(selectedProjectId);
    });
  });
});
