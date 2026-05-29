import { TakeoffServiceEstimateItem } from "./takeoffservice-estimateitem";
import { CostItem, EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';

import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { Estimate } from "@hcworkspace/ecui/shared/estimates/feature"
import { TranslocoTestingModule, TranslocoService } from "@jsverse/transloco";
import { TestBed } from "@angular/core/testing";
import { EstimateFieldsLoader } from '@hcworkspace/ecui/shared/estimates/feature';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { EstimateItemDto } from "@hcworkspace/ecui/shared/estimates/model";

describe('TakeoffServiceEstimateItem', () => {
  let estimate: Estimate;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [TranslocoHelper.provide()]
    }).compileComponents();
  });

  beforeEach(() => {
    EstimateFieldsLoader.translation = TestBed.inject(TranslocoService);
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);
  });

  describe('getEstimateItem', () => {
    it('should return a new EstimateItem with isNormalItem true when assembly header id and member id are both defined', () => {
      const estItem = { estimateId: "EstimateId", id: 'EstItemId'} as EstimateItemDto;
      estItem.assemblyHeaderId = '124';
      estItem.assemblyMemberId = '977';

      const ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);

      expect(ei.id).toBe('EstItemId');
      expect(ei.estimateId).toBe('EstimateId');
      expect(ei.isNormalItem).toBe(true);
    });

    it('should return a new EstimateItem with isNormalItem false when assembly header id is set but member id is empty', () => {
      const estItem = { estimateId: "EstimateId", id: 'EstItemId'} as EstimateItemDto;
      estItem.assemblyHeaderId = '124';
      estItem.assemblyMemberId = '';

      const ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);

      expect(ei.id).toBe('EstItemId');
      expect(ei.estimateId).toBe('EstimateId');
      expect(ei.isNormalItem).toBe(false);
    });
  });

  describe('totalizeCosts', () => {
    it('should not modify total or totalUnitCost when no costs are defined', () => {
      const estItem = new EstimateItem("EstimateId", 'EstItemId');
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
      const estItem = new EstimateItem("EstimateId", 'EstItemId');
      estItem.assemblyHeaderId = '124';
      estItem.assemblyMemberId = '';
      estItem.takeoffQuantity = 10;
      estItem.takeoffQuantityAdjusted = 10;
      estItem.takeoffQuantityMultiplier = 1;
      estItem.total = 0;
      estItem.totalUnitCost = 0;

      const cost = new CostItem("EstimateId", "ci_id");
      cost.costCategory = 'labor';
      cost.unitCost = 10;
      cost.unitCostAdjusted = 10;
      cost.total = 100;
      cost.totalAdjusted = 100;

      estItem.costs = { "Labor": cost };
      TakeoffServiceEstimateItem.totalizeCosts(estItem, true);

      expect(estItem.total).toBe(100);
      expect(estItem.totalUnitCost).toBe(10);
    });
  });
});
