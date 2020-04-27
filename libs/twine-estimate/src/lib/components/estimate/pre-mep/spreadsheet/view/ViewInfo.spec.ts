import { ViewInfo, ViewSortInfo, ViewConditionInfo } from "./ViewInfo";
import { DataType } from '../field/DataType';

describe('ViewInfo', () => {
    let viewInfo: ViewInfo;
    let vs1 = new ViewSortInfo("@", "test", "Test", DataType.Number);
    let vs2 = new ViewSortInfo("@", "test2", "Test2", DataType.Number);
    let vc1 = new ViewConditionInfo("@", "test", "Test", DataType.Number);
    let vc2 = new ViewConditionInfo("@", "test2", "Test2", DataType.Number);

    beforeEach(() => {

    });

    it('jsonAble', () => {

        viewInfo = new ViewInfo("test", "test", "test", undefined, [], [vs1, vs2], [vc1, vc2]);

        let json = viewInfo.jsonAble();
        expect(json).toBeTruthy();
      
        json = vs1.jsonAble();
        expect(json).toBeTruthy();

        json = vc1.jsonAble();
        expect(json).toBeTruthy();

    });

    it('sortsMatch', () => {
        let match: boolean;
      
        // same sorts
        match = ViewInfo.sortsMatch([vs1], [vs1]);
    
        expect(match).toBeTruthy();
      
        // diff length
        match = ViewInfo.sortsMatch([], [vs1]);

        expect(match).toBeFalsy();

        // diff sorts
        match = ViewInfo.sortsMatch([vs1], [vs2]);

        expect(match).toBeFalsy();
    });
    
    it('conditionsMatch', () => {
        let match: boolean;
      
        // same conds
        match = ViewInfo.conditionsMatch([vc1], [vc1]);
    
        expect(match).toBeTruthy();
      
        // diff length
        match = ViewInfo.conditionsMatch([], [vc1]);

        expect(match).toBeFalsy();

        // diff conds
        match = ViewInfo.conditionsMatch([vc1], [vc2]);

        expect(match).toBeFalsy();
    });
});