import { FlexGridUpdatableWrapper } from "./FlexGridUpdatableWrapper";
import { DataType } from '../field/DataType';
import { ViewState } from '../view/ViewState';
import { Column as WijmoColumn, FlexGrid, Row as WijmoRow } from '@grapecity/wijmo.grid'
import { ViewColumnInfo } from "../view/ViewInfo";

describe('FlexGridUpdatableWrapper', () => {
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;

    beforeEach(() => {

    });

    it('should be created', () => {
        let viewState = new ViewState(undefined);
        let flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);

        expect(flexGridUpdatableWrapper).toBeTruthy();
    });

    it('should handle columns', () => {
        let viewState = new ViewState(undefined);
        let flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);

        let column = new ViewColumnInfo("test", DataType.Number, "Test");
        let wjColumn = new WijmoColumn();
        FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);
        expect(wjColumn.binding).toBe(column.fieldName);
        expect(wjColumn.dataType).toBe(column.dataType);
     
        flexGridUpdatableWrapper.updateColumns([]);
        expect(flexGridUpdatableWrapper.columns.length).toBe(0);
        expect(flexGridUpdatableWrapper.wijmoColumns.length).toBe(0);

        flexGridUpdatableWrapper.updateColumns([column]);
        expect(flexGridUpdatableWrapper.columns.length).toBe(1);
        expect(flexGridUpdatableWrapper.wijmoColumns.length).toBe(1);
    });

});