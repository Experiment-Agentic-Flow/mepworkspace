import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

import { AssemblyCalculationService } from './assembly-calculation.service';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('AssemblyCalculationService', () => {
  let service: AssemblyCalculationService;

  const stateServiceStub = MockService(StateService, {
    featureAssemblyItemsEnhancements$: of(false),
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
    service = TestBed.inject(AssemblyCalculationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  [
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Length,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
        },
      },
      assemblyLength: undefined,
      assemblyCount: undefined,
      expectedResult: 0,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Length,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
        },
      },
      assemblyLength: 10,
      assemblyCount: undefined,
      expectedResult: 20,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
        },
      },
      assemblyLength: undefined,
      assemblyCount: undefined,
      expectedResult: 0,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
        },
      },
      assemblyLength: undefined,
      assemblyCount: 10,
      expectedResult: 20,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Length,
        quantity: 2,
        assemblyProperties: {}
      },
      assemblyLength: 10,
      assemblyCount: 0,
      isDuplicate: true,
      expectedResult: 20,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        quantity: 2,
        assemblyProperties: {}
      },
      assemblyLength: 0,
      assemblyCount: 10,
      isDuplicate: true,
      expectedResult: 20,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          itemQuantity: 3,
          itemFrequency: 1,
        },
      },
      assemblyLength: 0,
      assemblyCount: 10,
      isDuplicate: true,
      expectedResult: 30,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          itemQuantity: undefined,
          itemFrequency: 1
        },
      },
      assemblyLength: 0,
      assemblyCount: 10,
      isDuplicate: true,
      expectedResult: 10,
    },
  ].forEach((testcase) => {
    it('calculateTotal should return the correct value', () => {
      const result = service.calculateTotal(
        <any>testcase.estimateLineItem,
        testcase.assemblyLength,
        testcase.assemblyCount
      );

      expect(result).toEqual(testcase.expectedResult);
    });
  });

  [
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Length,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
          calculationBase: CalculationBaseType.Length,
        },
      },
      assemblyLength: undefined,
      assemblyCount: undefined,
      expectedResult: 0,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Length,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
          calculationBase: CalculationBaseType.Length,
        },
      },
      assemblyLength: 10,
      assemblyCount: undefined,
      expectedResult: 20,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          itemQuantity: 2,
          itemFrequency: 1,
          calculationBase: CalculationBaseType.Count,
        },
      },
      assemblyLength: undefined,
      assemblyCount: undefined,
      expectedResult: 0,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        quantity: 25,
        assemblyProperties: {
          itemQuantity: 25,
          itemFrequency: 1,
          calculationBase: CalculationBaseType.Absolute,
        },
      },
      assemblyLength: undefined,
      assemblyCount: 1,
      expectedResult: 25,
    },
  ].forEach((testcase) => {
    it('calculateTotal should return the correct value - assemblyItemsEnhancements enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureAssemblyItemsEnhancements$ = of(true);
      const result = service.calculateTotal(
        <any>testcase.estimateLineItem,
        testcase.assemblyLength,
        testcase.assemblyCount
      );

      expect(result).toEqual(testcase.expectedResult);
    });
  });

  describe('getCalculationBase', () => {
    it('should return length if assemblyItem has no assemblyProperties / calculationBase', () => {
      const assemblyItem: EstimateLineItem = {
        measureType: ItemMeasureType.Count,
      } as EstimateLineItem;

      const result = service.getCalculationBase(assemblyItem);

      expect(result).toEqual(CalculationBaseType.Count);
    });

    it('should return length if assemblyItem has assemblyProperties but no calculationBase', () => {
      const assemblyItem: EstimateLineItem = {
        measureType: ItemMeasureType.Length,
        assemblyProperties: {},
      } as EstimateLineItem;

      const result = service.getCalculationBase(assemblyItem);

      expect(result).toEqual(CalculationBaseType.Length);
    });

    it('should return count if assemblyItem has assemblyProperties with calculationBase set to count', () => {
      const assemblyItem: EstimateLineItem = {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          calculationBase: CalculationBaseType.Count,
        },
      } as EstimateLineItem;

      const result = service.getCalculationBase(assemblyItem);

      expect(result).toEqual(CalculationBaseType.Count);
    });

    it('should return length if assemblyItem has assemblyProperties with calculationBase set to length', () => {
      const assemblyItem: EstimateLineItem = {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          calculationBase: CalculationBaseType.Length,
        },
      } as EstimateLineItem;

      const result = service.getCalculationBase(assemblyItem);

      expect(result).toEqual(CalculationBaseType.Length);
    });

    it('should return absolute if assemblyItem has assemblyProperties with calculationBase set to absolute', () => {
      const assemblyItem: EstimateLineItem = {
        measureType: ItemMeasureType.Count,
        assemblyProperties: {
          calculationBase: CalculationBaseType.Absolute,
        },
      } as EstimateLineItem;

      const result = service.getCalculationBase(assemblyItem);

      expect(result).toEqual(CalculationBaseType.Absolute);
    });
  });
});
