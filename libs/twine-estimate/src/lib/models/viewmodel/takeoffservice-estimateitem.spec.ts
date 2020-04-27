import { TakeoffServiceEstimateItem } from "./takeoffservice-estimateitem";
import { EstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
//import { DataType } from '../field/DataType';
import { EstimateDataSource } from '../../components/estimate/pre-mep/spreadsheet/data/EstimateDataSource';

// import "../../components/estimate/pre-mep/spreadsheet/common/extensions/ArrayExtensions";
// import "../../components/estimate/pre-mep/spreadsheet/common/extensions/StringExtensions";
// import "../../components/estimate/pre-mep/spreadsheet/common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemGroupRow } from '../../components/estimate/pre-mep/spreadsheet/data/EstimateItem';
import { Estimate } from "../../components/estimate/pre-mep/spreadsheet/data/Estimate"

describe('TakeoffServiceEstimateItem', () => {
    let estimate: Estimate;
    
    beforeEach(() => {
        estimate = new Estimate("@test", "test estimate");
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
