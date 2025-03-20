import { TestBed } from '@angular/core/testing';
import { calculateLaborHours, calculateUnitPrice } from './calculation-helper';

describe('TopazAssemblyItemConverterService  ', () => {
 
  beforeEach(() => {
    TestBed.configureTestingModule({
    });
  }); 

  describe('calculateUnitPrice ', () => {
    it(`should return 0 if priceQuantity is 0`, () => {
    
      const result = calculateUnitPrice(10, 0);
      expect(result).toEqual(0);
    });

    it(`should return 0 if unit price is 0`, () => {
      const result = calculateUnitPrice(0, 10);
      expect(result).toEqual(0);
    });

    it(`should return unit price divided by priceQuantity to 3 decimal places if both priceQuanitity and unit price are set`, () => {
      const result = calculateUnitPrice(23, 3);
      expect(result).toEqual(7.667);
    });
  });

  describe('calculateLaborHours  ', () => {
    it(`should return 0 if laborQuantity is 0`, () => {
    
      const result = calculateLaborHours (10, 0);
      expect(result).toEqual(0);
    });

    it(`should return 0 if laborHours is 0`, () => {
      const result = calculateLaborHours (0, 10);
      expect(result).toEqual(0);
    });

    it(`should return laborHours divided by laborQuantity to 3 decimal places if both laborQuantity and laborHours are set`, () => {
      const result = calculateLaborHours (23, 3);
      expect(result).toEqual(7.667);
    });
  });
});
