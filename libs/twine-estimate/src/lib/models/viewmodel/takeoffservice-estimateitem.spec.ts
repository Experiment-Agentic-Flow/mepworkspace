import { TakeoffServiceEstimateItem } from "./takeoffservice-estimateitem";
import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
//import { DataType } from '../field/DataType';
import { EstimateDataSource } from '../../components/estimate/spreadsheet/data/EstimateDataSource';

// import "../../components/estimate/pre-mep/spreadsheet/common/extensions/ArrayExtensions";
// import "../../components/estimate/pre-mep/spreadsheet/common/extensions/StringExtensions";
// import "../../components/estimate/pre-mep/spreadsheet/common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemGroupRow } from '../../components/estimate/spreadsheet/data/EstimateItem';
import { Estimate } from "../../components/estimate/spreadsheet/data/Estimate"
import { TranslocoService } from "@ngneat/transloco";

describe('TakeoffServiceEstimateItem', () => {
    let estimate: Estimate;
    
    beforeEach(() => {
        let trans:TranslocoService;
        estimate = new Estimate("@test", "test estimate",trans);
        EstimateDataSource.buildMockEstimate(estimate);
    });

    it('load/save', () => {
        let recs = estimate.estimateItems.getAll();
        let dto = new TakeoffServiceEstimateItemDto()
        let item = recs[0];

        TakeoffServiceEstimateItem.loadFromEstimateItem(dto, item)
        expect(dto.itemId).toBe(item.id);

        let ei: EstimateItem;
        
        ei = TakeoffServiceEstimateItem.getEstimateItem(dto);
        expect(dto.itemId).toBe(ei.id);

        expect(item.description).toBe(ei.description);
    });

});
