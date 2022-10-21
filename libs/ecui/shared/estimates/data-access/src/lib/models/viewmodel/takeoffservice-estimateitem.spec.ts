import { TakeoffServiceEstimateItem } from "./takeoffservice-estimateitem";
import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "../dto/estimate-item";
import { EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';

import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { Estimate } from "@hcworkspace/ecui/shared/estimates/feature"
import { TranslocoTestingModule, TranslocoService  } from "@ngneat/transloco";
import { waitForAsync, TestBed } from "@angular/core/testing";
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { EstimateFieldsLoader } from 'libs/ecui/shared/estimates/feature/src/lib/data/EstimateFieldsLoader';

describe('TakeoffServiceEstimateItem', () => {
    let estimate: Estimate;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule],
            providers: [TranslocoHelper.provide()]
        }).compileComponents();
    }));

    beforeEach(() => {
        EstimateFieldsLoader.translation = TestBed.inject(TranslocoService);
        estimate = new Estimate('@test', 'test estimate');
        EstimateDataSource.buildMockEstimate(estimate);
    });

    it('load/save', () => {
        const recs = estimate.estimateItems.getAll();
        const dto = new TakeoffServiceEstimateItemDto()
        const dto2 = new TakeoffServiceEstimateItemDto()
        const item = recs[0];
        const item2 = recs[1];
        
        TakeoffServiceEstimateItem.loadFromEstimateItem(dto, item)
        expect(dto.itemId).toBe(item.id);

        let ei: EstimateItem;
        let estItem =  new EstimateItem("EstimateId", 'EstItemId');
        ei = TakeoffServiceEstimateItem.getEstimateItem(estItem);
        expect(estItem.id).toBe(ei.id);

        /*expect(item.description).toBe(ei.description);

        // make an empty cost type that can get removed
        item2.costItemsByCode = {};
        item2.createCostItem(estimate.costTypes.getAll()[0]);
        expect(Object.keys(item2.costItemsByCode).length).toBe(1);

        TakeoffServiceEstimateItem.loadFromEstimateItem(dto2, item2)
        expect(dto2.itemId).toBe(item2.id);

        ei = TakeoffServiceEstimateItem.getEstimateItem(dto2);
        expect(dto2.itemId).toBe(ei.id);
        expect(item2.description).toBe(ei.description);
        expect(Object.keys(ei.costItemsByCode).length).toBe(0);

        const badDto = new TakeoffServiceEstimateItemDto();
        badDto.itemId = item.id;
        badDto.secondaryPayload = '"itemDescription"';
        ei = TakeoffServiceEstimateItem.getEstimateItem(badDto);*/
      });
});
