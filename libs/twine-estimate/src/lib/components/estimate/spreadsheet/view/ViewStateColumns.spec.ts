import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { ViewState } from './ViewState';
import { FlexGridUpdatableWrapper } from './FlexGridUpdatableWrapper';

import { DefaultViewRecManager } from './DefaultViewRecManager';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './ViewRec';
import { ViewInfo, ViewSortInfo, ViewConditionInfo, GroupMode, ViewColumnInfo } from './ViewInfo';
import { ConditionCriteria } from '../field/ConditionInfo';
import { DataType } from '../field/DataType';
import { FieldPath } from '../field/FieldPath';
import { FormatGridValue } from "../pipes/FormatGridValuePipe";

import { TestBed } from '@angular/core/testing';
import { ViewInfoLoader } from "../services/ViewInfoLoader"

describe('ViewStateColumns', () => {
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;
    let viewState: ViewState;
    let viewInfo: ViewInfo;    
    let sortName: ViewSortInfo;
    let sortQuantity: ViewSortInfo;
    let columnName: ViewColumnInfo;
    let columnQuantity: ViewColumnInfo;    
    //let sortQuantityHeadTotals: ViewSortInfo;
    let condQty10: ViewConditionInfo;
 
    beforeEach(() => {
        condQty10 = new ViewConditionInfo("dummy", "quantity", "Quantity", DataType.Number, ConditionCriteria.EqualTo, 10);
        sortName = new ViewSortInfo("dummy", "name", "name", DataType.String, GroupMode.None);
        sortQuantity = new ViewSortInfo("dummy", "quantity", "Quantity", DataType.Number, GroupMode.None);
        columnName = new ViewColumnInfo("name", "Name", DataType.String);        
        columnQuantity = new ViewColumnInfo("quantity", "Quantity", DataType.Number);        

        viewInfo = new ViewInfo("test", "test", "test", undefined, [columnName, columnQuantity], [sortName, sortQuantity], [condQty10]);
        viewState = new ViewState(undefined);
        
        viewState.setViewInfo(viewInfo);
        flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);
  
    });

    it('should be created', () => {
        expect(viewState.viewStateColumns).toBeTruthy();
    });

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
  
    it('reorderColumns', () => {
        let newOrder = [columnQuantity, columnName];

        expect(viewInfo.columns[0].fieldName).toBe("name");
        expect(viewInfo.columns[1].fieldName).toBe("quantity");
        viewState.viewStateColumns.reorderColumns(newOrder);
        expect(viewInfo.columns[0].fieldName).toBe("quantity");
        expect(viewInfo.columns[1].fieldName).toBe("name");
    });

    it('removeColumn', () => {

        expect(viewInfo.columns.length).toBe(2);

        let result = viewState.viewStateColumns.removeColumn(-1);
        expect(result).toBe(-1);

        viewInfo.changedByUser = false;
        viewState.viewStateColumns.removeColumn(0);
        expect(viewInfo.columns.length).toBe(1);
        expect(viewInfo.changedByUser).toBeTruthy();

    });
    

});
