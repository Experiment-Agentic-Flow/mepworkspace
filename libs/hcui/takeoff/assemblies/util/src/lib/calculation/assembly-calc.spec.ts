import { TestBed } from '@angular/core/testing';
import * as AssemblyCalc from './assembly-calc'
import { AssemblyType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyContentItem } from "@hcworkspace/hcui/takeoff/assemblies/model";

describe('AssemblyCalc', () => {

  let itemsEmpty: AssemblyContentItem[] = [];
  let itemsCount: AssemblyContentItem[] = [ { measureType: ItemMeasureType.Count } as AssemblyContentItem];
  let itemsLength: AssemblyContentItem[] = [ { measureType: ItemMeasureType.Length } as AssemblyContentItem];
  let itemsLengthAndCount: AssemblyContentItem[] = [ { measureType: ItemMeasureType.Count } as AssemblyContentItem, { measureType: ItemMeasureType.Length } as AssemblyContentItem];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AssemblyCalc],
    });
  });

  describe('calculateLengthBasedTotalQuantity', () => {
    it('should return 0 if quantity is 0', () => {
      const result = AssemblyCalc.calculateLengthBasedTotalQuantity(0, 1, 5);

      expect(result).toEqual(0);
    });

    it('should return 0 if assemblyLength is 0', () => {
      const result = AssemblyCalc.calculateLengthBasedTotalQuantity(1, 0, 5);

      expect(result).toEqual(0);
    });

    it('should return divide by assemblyItemFrequency', () => {
      const result = AssemblyCalc.calculateLengthBasedTotalQuantity(10, 1, 2);

      expect(result).toEqual(5);
    });

  });

  describe('calculateCountBasedTotalQuantity', () => {
    it('should return 0 if count is 0', () => {
      const result = AssemblyCalc.calculateCountBasedTotalQuantity(1, 0, 1);

      expect(result).toEqual(0);
    });

    it('should return 0 if quantity is 0', () => {
      const result = AssemblyCalc.calculateCountBasedTotalQuantity(0, 1, 1);

      expect(result).toEqual(0);
    });

    it('should return divide by assemblyItemFrequency', () => {
      const result = AssemblyCalc.calculateCountBasedTotalQuantity(10, 1, 2);

      expect(result).toEqual(5);
    });
  });


  describe('recalculateAssemblyType', () => {

    it('should return Length if empty', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsEmpty);

      expect(result).toEqual(AssemblyType.Length);
    });

    it('should return Count if count', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsCount);

      expect(result).toEqual(AssemblyType.Count);
    });

    it('should return Length if lount', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsLength);

      expect(result).toEqual(AssemblyType.Length);
    });

    it('should return LengthAndCount if Length and Count', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsLengthAndCount);

      expect(result).toEqual(AssemblyType.LengthAndCount);
    });
  });  
});
