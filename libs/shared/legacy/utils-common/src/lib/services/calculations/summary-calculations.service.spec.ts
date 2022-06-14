import { TestBed } from '@angular/core/testing';

import { SummaryCalculationsService } from './summary-calculations.service';

describe('SummaryCalculationsService', () => {
  let service: SummaryCalculationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SummaryCalculationsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Calculate Totals', () => {
    it('calculateTotalPrice() should calc with quantity and price', () => {
      const result = service.calculateTotalPrice(555, 9.435, '0');
      expect(result).toEqual(5236.43);
    });

    it('calculateTotalPrice() should calc with quantity, price and integer pricePerUnit', () => {
      const result = service.calculateTotalPrice(42, 4.2, '100');
      expect(result).toEqual(1.76);
    });

    it('calculateTotalPrice() should calc with quantity, price and fractional pricePerUnit', () => {
      const result = service.calculateTotalPrice(42, 4.2, '1.5');
      expect(result).toEqual(117.6);
    });

    it('calculateTotalLaborHours() should calc with laborHours, laborFactor and quantity', () => {
      const result = service.calculateTotalLaborHours(42, 10, 10, '0');
      expect(result).toEqual(4200);
    });

    it('calculateTotalLaborHours() should calc with laborHours, laborFactor, quantity, and integer pricePerUnit', () => {
      const result = service.calculateTotalLaborHours(42, 10, 10, '100');
      expect(result).toEqual(42);
    });

    it('calculateTotalLaborHours() should calc with laborHours, laborFactor, quantity, and fractional pricePerUnit', () => {
      const result = service.calculateTotalLaborHours(42, 10, 10, '1.5');
      expect(result).toEqual(2800);
    });
  });
});
