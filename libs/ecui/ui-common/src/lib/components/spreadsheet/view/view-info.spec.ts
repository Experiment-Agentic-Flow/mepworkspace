import { 
    ViewInfo, ViewSortInfo, ViewConditionInfo, ViewColumnInfo, GroupOverrideUtils, GroupOverride, GroupMode, GrandTotalRowInfo, 
    ViewSettingsDto, ViewOperationData
} from "./view-info";
import { DataType, SortCompareMode, ConditionCriteria } from "@hcworkspace/ecui/utils-common";
import { ViewSortOrGroup } from "./view-sortorgroup";
import { ViewGroupRec, ViewRecGroupType } from './view-rec'

describe('ViewInfo', () => {
    //let viewInfo: ViewInfo;
    const vs1 = new ViewSortInfo("@", "test", "Test", DataType.Number);
    const vs2 = new ViewSortInfo("@", "test2", "Test2", DataType.Number);
    const vc1 = new ViewConditionInfo("@", "test", "Test", DataType.Number);
    const vc2 = new ViewConditionInfo("@", "test2", "Test2", DataType.Number);

    /* TODO: Uncomment if needed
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

        const dto: any = viewInfo.toDto();
        const viewInfoFrom = new ViewInfo();

        //viewInfoFrom.fromDto(dto);

        expect(dto.name).toBe(viewInfoFrom.name);
        expect(dto.createdBy).toBe(viewInfoFrom.createdBy);
        expect(dto.readOnly).toBe(viewInfoFrom.readOnly);
        expect(dto.columns.length).toBe(viewInfoFrom.columns.length);
        expect(dto.sorts.length).toBe(viewInfoFrom.sorts.length);
        expect(dto.conditions.length).toBe(viewInfoFrom.conditions.length);

        // TODO and so on
    });*/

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

        vc2.fieldName = vc1.fieldName;
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc2.fieldDisplayName = vc1.fieldDisplayName;
        vc2.dataType = DataType.String;
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.dataType = DataType.String;
        vc2.criteria = ConditionCriteria.LessThan;
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.criteria = ConditionCriteria.LessThan;
        vc2.value = 'a';
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.value = 'a';
        vc2.value2 = 'b';
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.value2 = 'b';
        vc2.matchCase = true;
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.matchCase = vc2.matchCase;
        vc2.compareToOtherFieldName = 'c';
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.compareToOtherFieldName = 'c';
        vc2.booleanOr = false;
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();

        vc1.booleanOr = false;
        vc1.not = true;
        expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBeFalsy();
    });

    it('deepClone', () => {
        const col = new ViewColumnInfo('code', 'Code', DataType.String);
        const myVS = ViewSortOrGroup.createGroupOrSortHeadingTotals(col, undefined, true, "desc");
        // TODO: Uncomment when figuring out
        //myVS.groupHeadOverrides = [];
        const src = new ViewInfo("test", "test", "test", undefined, [col], [myVS, vs2], [vc1, vc2]);
        src.grandTotalRowInfo = new GrandTotalRowInfo(true, 'any', ' ');

        const clone = ViewInfo.deepCloneNoTransient(src);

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
    });

    it('others', () => {
        const col = new ViewColumnInfo('code', 'Code', DataType.String);
        const myVS = ViewSortOrGroup.createGroupOrSortHeadingTotals(col, undefined, true, "desc");
        const src = new ViewInfo("test", "test", "test", undefined, [col], [myVS, vs2], [vc1, vc2]);

        expect(src.hasGrouping).toBeTruthy();
        expect(src.numberOfGroupsNoGaps).toBeTruthy();

        // ViewColumnInfo
        src.insertColumn(new ViewColumnInfo('desc', 'Desc', DataType.String), 0);
        expect(src.columns.length).toBe(2);

        src.moveColumn(1, 0);
        src.removeColumn(0);
        expect(src.columns.length).toBe(1);

        // ViewSortInfo
        src.insertSortInfo(new ViewSortInfo('@', 'desc', 'Desc', DataType.String), 0);
        expect(src.sorts.length).toBe(3);

        src.moveSortInfo(1, 0);
        src.removeSortInfo(0);
        expect(src.sorts.length).toBe(2);

        // ViewConditionInfo
        src.insertConditionInfo(new ViewConditionInfo('@', 'desc', 'Desc', DataType.String), 0);
        expect(src.conditions.length).toBe(3);

        src.moveConditionInfo(1, 0);
        src.removeConditionInfo(0);
        expect(src.conditions.length).toBe(2);

        new ViewSettingsDto();
        new ViewOperationData('delete');
    });

    it('findInfosForWbsTypes', () => {
        let view = new ViewInfo('id', 'name');
        const codes = ['type'];
        const fieldName = `prefix.${codes[0]}.code`;
        view.columns = [new ViewColumnInfo(fieldName, '', DataType.String), new ViewColumnInfo('', '', DataType.String)];

        let infos = view.findInfosForWbsTypes(codes);
        
        expect(infos).toBeDefined();
        expect(infos.columns.length).toBe(1);
        expect(infos.columns[0]).toBe(0);
        
        view.sorts = [new ViewSortInfo("id", fieldName, '', DataType.String), new ViewSortInfo("id", '', '', DataType.String)];
        view.conditions = [new ViewConditionInfo("id", fieldName, '', DataType.String), new ViewConditionInfo("id", '', '', DataType.String)];
        infos = view.findInfosForWbsTypes(codes);

        expect(infos.sorts.length).toBe(1);
        expect(infos.sorts[0]).toBe(fieldName);
        expect(infos.conditions.length).toBe(1);
        expect(infos.conditions[0]).toBe(fieldName);
    });
});

describe(GroupOverrideUtils.name, () => {
    it('getOverrideFieldName', () => {
        const fieldName = 'fieldName';
        const newName = 'newName';
        let sort = new ViewSortInfo('recTypeId', fieldName, 'displayName', DataType.String);
        sort.groupHeadOverrides = [new GroupOverride(fieldName, DataType.String, newName)];
        sort.groupTailOverrides = sort.groupHeadOverrides;

        let sorts: ViewSortInfo[] = [sort];
        let viewRec = { level: 0, groupType: ViewRecGroupType.HeadTotal} as ViewGroupRec;

        //expect(GroupOverrideUtils.getOverrideFieldName(viewRec, 'noName', sorts)).toBe('noName');
        expect(GroupOverrideUtils.getOverrideFieldName(viewRec, fieldName, sorts)).toBe(newName);

        viewRec.groupType = ViewRecGroupType.Heading;
        expect(GroupOverrideUtils.getOverrideFieldName(viewRec, fieldName, sorts)).toBe(newName);

        viewRec.groupType = ViewRecGroupType.TailTotal;
        expect(GroupOverrideUtils.getOverrideFieldName(viewRec, fieldName, sorts)).toBe(newName);
    });
});

describe(ViewSortInfo.name, () => {
    it('sortsMatch', () => {
        const sort1 = new ViewSortInfo('recTypeId', 'f1', 'd1', DataType.String);
        sort1.descending = true;
        sort1.separators = 1;
        sort1.grouping = GroupMode.Headings;
        sort1.compareMode = SortCompareMode.NonSmartNumber;

        const sort2 = new ViewSortInfo('recTypeId', 'f2', 'd2', DataType.Number);
        sort2.descending = false;

        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeFalsy();

        sort2.fieldName = sort1.fieldName;
        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeFalsy();

        sort2.descending = sort1.descending;
        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeFalsy();

        sort2.dataType = sort1.dataType;
        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeFalsy();

        sort2.separators = sort1.separators;
        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeFalsy();

        sort2.grouping = sort1.grouping;
        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeFalsy();

        sort2.compareMode = sort1.compareMode;
        expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBeTruthy();
    });
}); 

describe('GrandTotalRowInfo', () => {
    it('should work', () => {
        const subject = new GrandTotalRowInfo(true, 'any', ' ');
        expect(subject.getRowText(undefined, undefined)).toBe("Grand Total");
        /* BUG in getRowText
        const item = {id: '1', total: '123.45'};
        subject.displayAs = null;
        subject.displayInColumn = 'total';
        subject.displayAsIsCurlyKeys = true;
        expect(subject.getRowText(item, undefined)).toBeDefined();*/
    });
})