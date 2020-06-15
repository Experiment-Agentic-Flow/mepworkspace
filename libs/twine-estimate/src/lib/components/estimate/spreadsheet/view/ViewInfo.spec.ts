import { ViewInfo, ViewSortInfo, ViewConditionInfo, ViewColumnInfo } from "./ViewInfo";
import { DataType } from '../field/DataType';
import { ViewSortOrGroup } from '../util/ViewSortOrGroup';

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

    it('deepClone', () => {
        let col = new ViewColumnInfo('code', 'Code', DataType.String);
        let myVS = ViewSortOrGroup.createGroupOrSortHeadingTotals(col, true);
        // TODO: Uncomment when figuring out
        //myVS.groupHeadOverrides = [];
        const src = new ViewInfo("test", "test", "test", undefined, [col], [myVS, vs2], [vc1, vc2]);

        const clone = ViewInfo.deepClone(src);

        expect(clone).toBeDefined();
        expect(clone instanceof ViewInfo).toBeTruthy();
        expect(clone.name).toBe(src.name);

        expect(clone.columns.length).toBe(src.columns.length);
        expect(clone.columns[0].fieldName).toBe(src.columns[0].fieldName);

        expect(clone.sorts.length).toBe(src.sorts.length);
        expect(clone.sorts[0].recTypeId).toBe(src.sorts[0].recTypeId);
        expect(clone.sorts[0].groupHeadDescripOrName.dataTypeMap).toBeDefined();

        expect(clone.conditions.length).toBe(src.conditions.length);
        expect(clone.conditions[0].recTypeId).toBe(src.conditions[0].recTypeId);

        // TODO: GrandTotalRowInfo
    });
});