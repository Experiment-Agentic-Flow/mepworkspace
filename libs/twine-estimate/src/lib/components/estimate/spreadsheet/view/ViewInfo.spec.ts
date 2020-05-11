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

    it('toDto', () => {

        viewInfo = new ViewInfo("test", "test", "test", undefined, [], [vs1, vs2], [vc1, vc2]);

        let dto = viewInfo.toDto();
        expect(dto).toBeTruthy();
      
        dto = vs1.toDto();
        expect(dto).toBeTruthy();

        dto = vc1.toDto();
        expect(dto).toBeTruthy();

    });

    it('fromDto', () => {

        viewInfo = new ViewInfo("test", "test", "test", undefined, [], [vs1], [vc1, vc2]);
        viewInfo.readOnly = true;
        viewInfo.createdBy = "Dan";

        let dto: any = viewInfo.toDto();
        let viewInfoFrom = new ViewInfo();
        
        viewInfoFrom.fromDto(dto);

        expect(dto.name).toBe(viewInfoFrom.name);
        expect(dto.createdBy).toBe(viewInfoFrom.createdBy);
        expect(dto.readOnly).toBe(viewInfoFrom.readOnly);
        expect(dto.columns.length).toBe(viewInfoFrom.columns.length);
        expect(dto.sorts.length).toBe(viewInfoFrom.sorts.length);
        expect(dto.conditions.length).toBe(viewInfoFrom.conditions.length);

        // TODO and so on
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

    // UTs for gridColumnsWereResized and others
});