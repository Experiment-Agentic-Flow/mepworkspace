import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

import { AssemblyCalculationService } from './assembly-calculation.service';

describe('AssemblyCalculationService', () => {
  let service: AssemblyCalculationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssemblyCalculationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  [
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Length,
        assemblyProperties:{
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
        assemblyProperties:{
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
        assemblyProperties:{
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
        assemblyProperties:{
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
        assemblyProperties:{}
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
        assemblyProperties:{}
      },
      assemblyLength: 0,
      assemblyCount: 10,
      isDuplicate: true,
      expectedResult: 20,
    },
    {
      estimateLineItem: {
        measureType: ItemMeasureType.Count,        
        assemblyProperties:{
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
});
