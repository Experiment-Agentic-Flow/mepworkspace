import { TestBed } from '@angular/core/testing';
import { BomLineModel } from '@hcworkspace/sxui/procurement-projects/model';
import { BomOrderCalculationService } from './bom-order-calculation.service';

describe('BomOrderCalculationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BomOrderCalculationService],
    });
  });

  describe('calculateOrderedQuantiy', () => {
    it('should return ordered quantity for requested bom line', () => {
      const bomLine = {
        requiredQuantity: 8,
        orders: [{ quantity: 1 }, { quantity: 2 }],
      } as BomLineModel;

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      const orderedQuantity = bomOrderCalculationService.calculateOrderedQuantity(bomLine);

      expect(orderedQuantity).toEqual(3);
    });

    it('should return zero ordered quantity if there is no associated order for bom line', () => {
      const bomLine = {
        requiredQuantity: 8,
      } as BomLineModel;

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      const orderedQuantity = bomOrderCalculationService.calculateOrderedQuantity(bomLine);

      expect(orderedQuantity).toEqual(0);
    });
  });

  describe('calculateOutstandingQuantity', () => {
    it('should return outstanding quantity for requested bom line', () => {
        const bomLine = {
          requiredQuantity: 8,
          orders: [{ quantity: 1 }, { quantity: 2 }],
        } as BomLineModel;
  
        const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
        const outstandingQuantity = bomOrderCalculationService.calculateOutstandingQuantity(bomLine);
  
        expect(outstandingQuantity).toEqual(5);
      });
  
      it('should return zero outstanding quantity if quantity ordered more than required quantity', () => {
        const bomLine = {
          requiredQuantity: 8,
          orders: [{ quantity: 10 }, { quantity: 2 }],
        } as BomLineModel;
  
        const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
        const outstandingQuantity = bomOrderCalculationService.calculateOutstandingQuantity(bomLine);
  
        expect(outstandingQuantity).toEqual(0);
      });
  });
});
