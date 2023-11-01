import { TestBed } from '@angular/core/testing';
import { BomOrderCalculationService } from './bom-order-calculation.service';
import { OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';

describe('BomOrderCalculationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BomOrderCalculationService],
    });
  });

  describe('calculateOrderedQuantiy', () => {
    it('should return ordered quantity for requested bom line', () => {
      const orders = [{ quantity: 1 } , { quantity: 2 }] as OrderLineModel[];

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      const orderedQuantity = bomOrderCalculationService.calculateOrderedQuantity(orders);

      expect(orderedQuantity).toEqual(3);
    });

    it('should return zero ordered quantity if there is no associated order for bom line', () => {
      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      const orderedQuantity = bomOrderCalculationService.calculateOrderedQuantity([]);

      expect(orderedQuantity).toEqual(0);
    });
  });

  describe('calculateOutstandingQuantity', () => {
    it('should return outstanding quantity for requested bom line', () => {
        const requiredQuantity = 8;
        const orders = [{ quantity: 1 } , { quantity: 2 }] as OrderLineModel[];

        const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
        const outstandingQuantity = bomOrderCalculationService.calculateOutstandingQuantity(requiredQuantity, orders);

        expect(outstandingQuantity).toEqual(5);
      });

      it('should return zero outstanding quantity if quantity ordered more than required quantity', () => {
        const requiredQuantity = 8;
        const orders = [{ quantity: 10 } , { quantity: 2 }] as OrderLineModel[];

        const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
        const outstandingQuantity = bomOrderCalculationService.calculateOutstandingQuantity(requiredQuantity, orders);

        expect(outstandingQuantity).toEqual(0);
      });
  });
});
