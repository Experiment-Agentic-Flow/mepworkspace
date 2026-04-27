import { ViewState } from './view-state';

import { ViewInfo, ViewSortInfo, ViewConditionInfo, GroupMode, ViewColumnInfo } from './view-info';
import { ConditionCriteria } from "@hcworkspace/ecui/utils-common-model";
import { DataType } from '@hcworkspace/ecui/utils-common-model';

describe('ViewStateColumns', () => {
    let viewState: ViewState;
    let viewInfo: ViewInfo;
    let sortName: ViewSortInfo;
    let sortQuantity: ViewSortInfo;
    let columnName: ViewColumnInfo;
    let columnQuantity: ViewColumnInfo;
    let condQty10: ViewConditionInfo;

    beforeEach(() => {
        condQty10 = new ViewConditionInfo("dummy", "quantity", "Quantity", DataType.Number, ConditionCriteria.EqualTo, 10);
        sortName = new ViewSortInfo("dummy", "name", "name", DataType.String, GroupMode.None);
        sortQuantity = new ViewSortInfo("dummy", "quantity", "Quantity", DataType.Number, GroupMode.None);
        columnName = new ViewColumnInfo("name", "Name", DataType.String);
        columnQuantity = new ViewColumnInfo("quantity", "Quantity", DataType.Number);

        viewInfo = new ViewInfo("test", "test", "test", undefined, [columnName, columnQuantity], [sortName, sortQuantity], [condQty10]);
        viewState = new ViewState();

        viewState.setViewInfo(viewInfo);
    });

    describe('component creation', () => {
        it('should be created', () => { // COVERAGE_ONLY
            expect(viewState.viewStateColumns).toBeTruthy();
        });
    });

    // tests that exercise multiple methods or combined behavior are placed under 'general'
    describe('general', () => {
        it('hideColumn/unhideColumn', () => {

            viewState.viewStateColumns.hideColumn(1);
            expect(viewInfo.columns[0].hidden).toBeFalsy();
            expect(viewInfo.columns[1].hidden).toBeTruthy();

            viewState.viewStateColumns.hideColumn(0);
            expect(viewInfo.columns[0].hidden).toBeTruthy();

            let test = viewState.viewStateColumns.columnToLeftIsHidden(1);
            expect(test).toBeTruthy();

            // out of range test
            test = viewState.viewStateColumns.columnToLeftIsHidden(0);
            expect(test).toBeFalsy();

            test = viewState.viewStateColumns.columnToRightIsHidden(0);
            expect(test).toBeTruthy();

            // out of range test
            test = viewState.viewStateColumns.columnToRightIsHidden(1);
            expect(test).toBeFalsy();

            // test with column rather than index
            test = viewState.viewStateColumns.columnToLeftIsHidden(columnQuantity);
            expect(test).toBeTruthy();

            // test with column rather than index
            test = viewState.viewStateColumns.columnToRightIsHidden(columnName);
            expect(test).toBeTruthy();

            viewState.viewStateColumns.unhideColumnToTheLeft(1);
            expect(viewInfo.columns[0].hidden).toBeFalsy();

            viewState.viewStateColumns.unhideColumnToTheRight(0);
            expect(viewInfo.columns[1].hidden).toBeFalsy();
        });
    });

    describe('reorderColumns', () => {
        it('reorderColumns', () => {
            const newOrder = [columnQuantity.fieldName, columnName.fieldName];

            expect(viewInfo.columns[0].fieldName).toBe("name");
            expect(viewInfo.columns[1].fieldName).toBe("quantity");
            viewState.viewStateColumns.reorderColumns(newOrder);
            expect(viewInfo.columns[0].fieldName).toBe("quantity");
            expect(viewInfo.columns[1].fieldName).toBe("name");
        });
    });

    describe('resizedColumn', () => {
        it('resizedColumn', () => {
          const spy = jest.spyOn(viewState, 'columnsChanged');
          viewInfo.columns[0].width = 200;
          viewState.viewStateColumns.resizedColumn(0, 100);
          expect(viewInfo.columns[0].width).toBe(100);
          expect(spy).toHaveBeenCalledTimes(1);

          // bad column index is ignored
          viewState.viewStateColumns.resizedColumn(100, 200);
          expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    describe('removeColumn', () => {
        it('removeColumn', () => {
            expect(viewInfo.columns.length).toBe(2);

            const result = viewState.viewStateColumns.removeColumn(-1);
            expect(result).toBe(-1);
            
            viewInfo.changedByUser = false;
            viewState.viewStateColumns.removeColumn(0);
            expect(viewInfo.columns.length).toBe(1);
            expect(viewInfo.changedByUser).toBeTruthy();
        });
    });

    describe('insertedColumns', () => {
        it('insertedColumns', () => {
            const ci = new ViewColumnInfo("desc", "Description", DataType.String);
            viewState.viewStateColumns.insertedColumns([ci], 0);
            expect(viewInfo.columns.length).toBe(3);
            expect(viewInfo.columns[0].fieldName).toBe("desc");
        });
    });
});
