import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { AssemblyCalculationService } from './assembly-calculation.service';

describe('AssemblyCalculationService', () => {
  let stateService: StateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: StateService, useValue: stateService }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(AssemblyCalculationService);
    expect(service).toBeTruthy();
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
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        quantity: 25,
        assemblyProperties: {
          itemFrequency: 1,
          calculationBase: CalculationBaseType.Count,
        },
      },
      assemblyLength: undefined,
      assemblyCount: 1,
      expectedResult: 1,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,
        quantity: 2,
        assemblyProperties: {
          calculationBase: CalculationBaseType.Count,
        },
      },
      assemblyLength: 0,
      assemblyCount: 10,
      isDuplicate: true,
      expectedResult: 20,
    },
  ].forEach((testcase) => {
    it('calculateTotal should return the correct value', () => {
      const service = TestBed.inject(AssemblyCalculationService);

      const result = service.calculateTotal(
        <any>testcase.estimateLineItem,
        testcase.assemblyLength,
        testcase.assemblyCount
      );

      expect(result).toEqual(testcase.expectedResult);
    });
  });
});
