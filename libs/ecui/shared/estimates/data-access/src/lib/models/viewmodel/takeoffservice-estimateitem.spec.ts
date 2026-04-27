import { TakeoffServiceEstimateItem } from "./takeoffservice-estimateitem";
import { CostItem, EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';

import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { Estimate } from "@hcworkspace/ecui/shared/estimates/feature"
import { TranslocoTestingModule, TranslocoService  } from "@jsverse/transloco";
import { TestBed } from "@angular/core/testing";
import { EstimateFieldsLoader } from '@hcworkspace/ecui/shared/estimates/feature';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';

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
      it('should reassign isNormalItem as true if the assembly header and member ids are defined', () => {
        let ei: EstimateItem;
        let estItem =  new EstimateItem("EstimateId", 'EstItemId');
        estItem.assemblyHeaderId = '124';
        estItem.assemblyMemberId = '977';

        ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);

        expect(ei.id).toBe(estItem.id);
        expect(ei.isNormalItem).toBeTruthy();
      });

      it('should reassign isNormalItem as false if the assembly header have id and member is not have id', () => {
        let ei: EstimateItem;
        let estItem =  new EstimateItem("EstimateId", 'EstItemId');
        estItem.assemblyHeaderId = '124';
        estItem.assemblyMemberId = '';

        ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);

        expect(ei.id).toBe(estItem.id);
        expect(ei.isNormalItem).toBeFalsy();
      });
    });

    describe('totalizeCosts', () => {
      it('should totalizeCosts', () => {
        let estItem =  new EstimateItem("EstimateId", 'EstItemId');
        estItem.assemblyHeaderId = '124';
        estItem.assemblyMemberId = '';
        estItem.takeoffQuantity = 10;
        estItem.takeoffQuantityAdjusted = 10;
        estItem.takeoffQuantityMultiplier = 1;
        estItem.total = 0;
        estItem.totalUnitCost = 0;

        TakeoffServiceEstimateItem.totalizeCosts(estItem, false);
        TakeoffServiceEstimateItem.totalizeCosts(estItem, true);
        expect(estItem.total).toBe(0);

        let cost = new CostItem("EstimateId", "ci_id");
        cost.costCategory = 'labor';
        cost.unitCost = 10;
        cost.unitCostAdjusted = 10;
        cost.total = 100;
        cost.totalAdjusted = 100;

        estItem.costs ={};
        estItem.costs["Labor"] = cost;
        TakeoffServiceEstimateItem.totalizeCosts(estItem, true);
        expect(estItem.total).toBe(100);

      });
    });
});
