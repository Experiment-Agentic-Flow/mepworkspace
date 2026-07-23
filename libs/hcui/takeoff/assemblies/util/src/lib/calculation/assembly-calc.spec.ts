import { TestBed } from '@angular/core/testing';
import * as AssemblyCalc from './assembly-calc';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

describe('AssemblyCalc', () => {
  let itemsEmpty: AssemblyItem[] = [];
  let itemsCount: AssemblyItem[] = [
    { measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count } as AssemblyItem,
  ];
  let itemsLength: AssemblyItem[] = [
    { measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length } as AssemblyItem,
  ];
  let itemsLengthAndCount: AssemblyItem[] = [
    { measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Count } as AssemblyItem,
    { measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length } as AssemblyItem,
  ];
  let itemsAbsolute: AssemblyItem[] = [
    { measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Absolute } as AssemblyItem,
    { measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Absolute } as AssemblyItem,
  ];
  let itemsAbsoluteAndLength: AssemblyItem[] = [
    { measureType: ItemMeasureType.Count, calculationBase: CalculationBaseType.Absolute } as AssemblyItem,
    { measureType: ItemMeasureType.Length, calculationBase: CalculationBaseType.Length } as AssemblyItem,
  ];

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

    it('should return Count if count only', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsCount);

      expect(result).toEqual(AssemblyType.Count);
    });

    it('should return Length if length only', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsLength);

      expect(result).toEqual(AssemblyType.Length);
    });

    it('should return LengthAndCount if Length and Count', () => {
      const result = AssemblyCalc.recalculateAssemblyType(itemsLengthAndCount);

      expect(result).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('recalculateAssemblyTypeCalculationBase', () => {
    it('should return Length if empty', () => {
      const result = AssemblyCalc.recalculateAssemblyTypeCalculationBase(itemsEmpty);

      expect(result).toEqual(AssemblyType.Length);
    });

    it('should return Count if count only', () => {
      const result = AssemblyCalc.recalculateAssemblyTypeCalculationBase(itemsCount);

      expect(result).toEqual(AssemblyType.Count);
    });

    it('should return Length if length only', () => {
      const result = AssemblyCalc.recalculateAssemblyTypeCalculationBase(itemsLength);

      expect(result).toEqual(AssemblyType.Length);
    });

    it('should return LengthAndCount if Length and Count', () => {
      const result = AssemblyCalc.recalculateAssemblyTypeCalculationBase(itemsLengthAndCount);

      expect(result).toEqual(AssemblyType.LengthAndCount);
    });
  });

  describe('isAllAbsoluteAssembly', () => {
    it('should return true if all items are absolute', () => {
      const result = AssemblyCalc.isAllAbsoluteAssembly(itemsAbsolute);

      expect(result).toEqual(true);
    });

    it('should return false if one item is not absolute', () => {
      const result = AssemblyCalc.isAllAbsoluteAssembly(itemsAbsoluteAndLength);

      expect(result).toEqual(false);
    });
  });
});
