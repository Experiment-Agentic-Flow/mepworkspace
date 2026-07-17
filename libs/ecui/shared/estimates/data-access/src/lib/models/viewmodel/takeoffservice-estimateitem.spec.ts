import { TakeoffServiceEstimateItem } from './takeoffservice-estimateitem';
import { CostItem, EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';

import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TestBed } from '@angular/core/testing';
import { EstimateFieldsLoader } from '@hcworkspace/ecui/shared/estimates/feature';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';

describe('TakeoffServiceEstimateItem', () => {
  let estimate: Estimate;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [TranslocoHelper.provide()],
    }).compileComponents();
  });

  beforeEach(() => {
    EstimateFieldsLoader.translation = TestBed.inject(TranslocoService);
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);
  });

  describe('getEstimateItem', () => {
    it('should return a new EstimateItem with isNormalItem true when assembly header id and member id are both defined', () => {
      const estItem = { estimateId: 'EstimateId', id: 'EstItemId' } as EstimateItemDto;
      estItem.assemblyHeaderId = '124';
      estItem.assemblyMemberId = '977';

      const ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);

      expect(ei.id).toBe('EstItemId');
      expect(ei.estimateId).toBe('EstimateId');
      expect(ei.isNormalItem).toBe(true);
    });

    it('should return a new EstimateItem with isNormalItem false when assembly header id is set but member id is empty', () => {
      const estItem = { estimateId: 'EstimateId', id: 'EstItemId' } as EstimateItemDto;
      estItem.assemblyHeaderId = '124';
      estItem.assemblyMemberId = '';

      const ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);

      expect(ei.id).toBe('EstItemId');
      expect(ei.estimateId).toBe('EstimateId');
      expect(ei.isNormalItem).toBe(false);
    });
  });

  describe('stringifyPayload', () => {
    it('should serialize an EstimateItem to a JSON string via its toDto output', () => {
      const estItem = new EstimateItem('EstimateId', 'ItemId');
      estItem.takeoffQuantity = 5;

      const result = TakeoffServiceEstimateItem.stringifyPayload(estItem);

      expect(typeof result).toBe('string');
      const parsed = JSON.parse(result);
      expect(parsed.id).toBe('ItemId');
      expect(parsed.estimateId).toBe('EstimateId');
    });

    it('should produce output that round-trips through parsePayload', () => {
      const original = new EstimateItem('EstId', 'ItemId2');
      original.takeoffQuantity = 10;
      original.description = 'Round-trip item';

      const json = TakeoffServiceEstimateItem.stringifyPayload(original);
      const restored = new EstimateItem('EstId', 'ItemId2');
      TakeoffServiceEstimateItem.parsePayload(restored, json);

      expect(restored.takeoffQuantity).toBe(10);
      expect(restored.description).toBe('Round-trip item');
    });
  });

  describe('parsePayload', () => {
    it('should populate an EstimateItem from a JSON string payload', () => {
      const estItem = new EstimateItem('EstimateId', 'PItem1');
      const dto = { estimateId: 'EstimateId', id: 'PItem1', description: 'Parsed desc', takeoffQuantity: 7 };
      const jsonStr = JSON.stringify(dto);

      TakeoffServiceEstimateItem.parsePayload(estItem, jsonStr);

      expect(estItem.description).toBe('Parsed desc');
      expect(estItem.takeoffQuantity).toBe(7);
    });

    it('should populate an EstimateItem from an object payload (non-string)', () => {
      const estItem = new EstimateItem('EstimateId', 'PItem2');
      const payload = { estimateId: 'EstimateId', id: 'PItem2', description: 'Object payload', takeoffQuantity: 3 };

      TakeoffServiceEstimateItem.parsePayload(estItem, payload);

      expect(estItem.description).toBe('Object payload');
      expect(estItem.takeoffQuantity).toBe(3);
    });

    it('should reset totalUnitCost and total to 0 when there are no costs', () => {
      const estItem = new EstimateItem('EstimateId', 'PItem3');
      estItem.totalUnitCost = 999;
      estItem.total = 999;
      const payload = { estimateId: 'EstimateId', id: 'PItem3' };

      TakeoffServiceEstimateItem.parsePayload(estItem, payload);

      expect(estItem.totalUnitCost).toBe(0);
      expect(estItem.total).toBe(0);
    });
  });

  describe('totalizeCosts', () => {
    it('should not modify total or totalUnitCost when no costs are defined', () => {
      const estItem = new EstimateItem('EstimateId', 'EstItemId');
      estItem.takeoffQuantity = 10;
      estItem.takeoffQuantityAdjusted = 10;
      estItem.takeoffQuantityMultiplier = 1;
      estItem.total = 0;
      estItem.totalUnitCost = 0;

      TakeoffServiceEstimateItem.totalizeCosts(estItem, false);
      TakeoffServiceEstimateItem.totalizeCosts(estItem, true);

      expect(estItem.total).toBe(0);
      expect(estItem.totalUnitCost).toBe(0);
    });

    it('should accumulate total and totalUnitCost from non-empty cost items when checkConsistency is true', () => {
      const estItem = new EstimateItem('EstimateId', 'EstItemId');
      estItem.assemblyHeaderId = '124';
      estItem.assemblyMemberId = '';
      estItem.takeoffQuantity = 10;
      estItem.takeoffQuantityAdjusted = 10;
      estItem.takeoffQuantityMultiplier = 1;
      estItem.total = 0;
      estItem.totalUnitCost = 0;

      const cost = new CostItem('EstimateId', 'ci_id');
      cost.costCategory = 'labor';
      cost.unitCost = 10;
      cost.unitCostAdjusted = 10;
      cost.total = 100;
      cost.totalAdjusted = 100;

      estItem.costs = { Labor: cost };
      TakeoffServiceEstimateItem.totalizeCosts(estItem, true);

      expect(estItem.total).toBe(100);
      expect(estItem.totalUnitCost).toBe(10);
    });
  });
});
