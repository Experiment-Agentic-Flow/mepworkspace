import { TestBed } from '@angular/core/testing';
import * as PriceAndLaborTotals from './price-labor';

describe('PriceAndLaborTotals', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PriceAndLaborTotals],
    });
  });

  describe('calculateTotalPrice', () => {
    it('should return 0 if price is 0', () => {
      const result = PriceAndLaborTotals.calculateTotalPrice(0, 1, 5);

      expect(result).toEqual(0);
    });

    it('should return 0 if quantity is 0', () => {
      const result = PriceAndLaborTotals.calculateTotalPrice(1, 0, 5);

      expect(result).toEqual(0);
    });

    it('should return 0 if priceQuantity is 0', () => {
      const result = PriceAndLaborTotals.calculateTotalPrice(1, 5, 0);

      expect(result).toEqual(0);
    });

    it('should return the calculated price to 2 decimals when price, quantity and priceQuantity are > 0', () => {
      const result = PriceAndLaborTotals.calculateTotalPrice(11.736842, 23, 3);

      expect(result).toEqual(89.98);
    });
  });

  describe('calculateTotalLabor', () => {
    it('should return 0 if labor is 0', () => {
      const result = PriceAndLaborTotals.calculateTotalLabor(0, 1, 5);

      expect(result).toEqual(0);
    });

    it('should return 0 if quantity is 0', () => {
      const result = PriceAndLaborTotals.calculateTotalLabor(1, 0, 5);

      expect(result).toEqual(0);
    });

    it('should return 0 if laborUnit is 0', () => {
      const result = PriceAndLaborTotals.calculateTotalLabor(1, 5, 0);

      expect(result).toEqual(0);
    });

    it('should return the calculated labor to 3 decimals when labor, quantity and laborUnit are > 0', () => {
      const result = PriceAndLaborTotals.calculateTotalLabor(11.736842, 23, 3);

      expect(result).toEqual(89.982);
    });
  });
});
