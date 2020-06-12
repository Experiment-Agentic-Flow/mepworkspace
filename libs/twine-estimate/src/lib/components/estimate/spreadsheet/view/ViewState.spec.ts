import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { ViewState } from './ViewState';
import { DefaultViewRecManager } from './DefaultViewRecManager';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './ViewRec';
import { ViewInfo, ViewSortInfo, ViewConditionInfo, GroupMode, ViewColumnInfo } from './ViewInfo';
import { ConditionCriteria } from '../field/ConditionInfo';
import { DataType } from '../field/DataType';
import { FieldPath } from '../field/FieldPath';
import { FormatGridValue } from "../pipes/FormatGridValuePipe";

import { TestBed } from '@angular/core/testing';
import { ViewInfoLoader } from "../services/ViewInfoLoader"

class SimpleGroupRec implements ViewGroupRec {
  constructor(public id: string, public name: string, public quantity: number) { }

  level: number;
  groupType: ViewRecGroupType;
  sorts: ViewSortInfo[]; // can be used by the record to display group rows the way it wants

  static factory(params: any, template: object): SimpleGroupRec {
    // TODO: this is temp code
    let rand = Math.random()
    let dataItem = new SimpleGroupRec("@" + rand, "", 0);

    return dataItem;
  }

}


class SimpleRec implements ViewRec {
  constructor(public id: string, public name: string, public quantity: number, public unitCost: number, public total?: number) {
    
   }
  
  static recalcOnFieldChange(dataItem: SimpleRec, fieldName: string, oldValue: any, newValue: any): object {
    if (fieldName == FieldPath.nameof<SimpleRec>("quantity") || fieldName == FieldPath.nameof<SimpleRec>("unitCost"))
      dataItem.total = dataItem.quantity * dataItem.unitCost;
    else if (fieldName == FieldPath.nameof<SimpleRec>("quantity") || fieldName == FieldPath.nameof<SimpleRec>("unitCost"))
      dataItem.unitCost = dataItem.quantity ? dataItem.unitCost / dataItem.quantity : 0;

    return {};
  }
}


describe('ViewState', () => {
    let viewState: ViewState;
    let recs: SimpleRec[];
    let sorts: ViewSortInfo[];
    let sortName: ViewSortInfo;
    let sortQuantity: ViewSortInfo;
    let sortQuantityHeadTotals: ViewSortInfo;
    let condQty10: ViewConditionInfo;
 
    beforeEach(() => {
        viewState = new ViewState(undefined);
  
        recs = [];
        recs.push({ id: "1", name: "hello5", quantity: 10, unitCost: 5 });
        recs.push({ id: "2", name: "hello4", quantity: 20, unitCost: 4 });
        recs.push({ id: "3", name: "hello2", quantity: 10, unitCost: 2 });
        recs.push({ id: "4", name: "hello3", quantity: 20, unitCost: 3 });
        recs.push({ id: "5", name: "hello1", quantity: 30, unitCost: 1 });

        condQty10 = new ViewConditionInfo("dummy", "quantity", "Quantity", DataType.Number, ConditionCriteria.EqualTo, 10);
        sortName = new ViewSortInfo("dummy", "name", "Name", DataType.String, GroupMode.None);
        sortQuantity = new ViewSortInfo("dummy", "quantity", "Quantity", DataType.Number, GroupMode.None);
        sortQuantityHeadTotals = new ViewSortInfo("dummy", "quantity", "Quantity", DataType.Number, GroupMode.HeadTotals);
        sorts = [];
    });

    it('should be created', () => {
        expect(viewState).toBeTruthy();
    });
/*
    it('should be recalc total == unitcost * quantity', () => {

        let vrm = new DefaultViewRecManager("dummy");
        vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 8);
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("unitCost"), 3);

        viewState.userChangedField(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 100);

        expect(recs[0].total).toBe(300);
    });
*/
    it('setViewInfo', () => {
        let vrm = new DefaultViewRecManager("dummy");
        //vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;

        let viewInfo = new ViewInfo("test", "test", "test", undefined, [], [sortName, sortQuantity], [condQty10]);

        let refresh = viewState.setViewInfo(viewInfo);

        expect(refresh).toBeTruthy();
    });
    
    
    it('viewHasGrouping', () => {
        let vrm = new DefaultViewRecManager("dummy");
        //vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;
        
        let viewInfo = new ViewInfo("test", "test", "test", undefined, [], [sortName, sortQuantity], [condQty10]);
        viewState.setViewInfo(viewInfo);

        expect(viewState.viewHasGrouping).toBeFalsy();

        viewInfo = new ViewInfo("test", "test", "test", undefined, [], [sortName, sortQuantityHeadTotals], [condQty10]);
        viewState.setViewInfo(viewInfo);

        expect(viewState.viewHasGrouping).toBeTruthy();

    });


    it('getFormattedText', () => {
        let vrm = new DefaultViewRecManager("dummy");
        //vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 88);

        let value = viewState.getFormattedText(recs[0], FieldPath.nameof<SimpleRec>("quantity"), DataType.Number, "N0");
        expect(value).toBe("88");
      
        viewState.viewRecManager.fieldValueFormatter = FormatGridValue.format;
        value = viewState.getFormattedText(recs[0], FieldPath.nameof<SimpleRec>("quantity"), DataType.Number, "N0");
        expect(value).toBe("88");
 
    });
  
    it('getFormattedGridFooterText', () => {
        let vrm = new DefaultViewRecManager("dummy");
        //vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;

        recs[0].name = "Earl";
        recs[0].quantity = 88;
        
        let value1 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, undefined);
        expect(value1).toBe("");

        let columnQty = new ViewColumnInfo(FieldPath.nameof<SimpleRec>("quantity"), "Quantity", DataType.Number, 20, "", "N0");
        let value2 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnQty, (fieldName: string) => true);
        expect(value2).toBe("88");

        const valueNotValidFieldWithNoTest = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnQty);
        expect(valueNotValidFieldWithNoTest).toBe("");

        
        let columnName = new ViewColumnInfo(FieldPath.nameof<SimpleRec>("name"), "Name", DataType.String);
        viewState.viewRecManager.descriptionOrNameFieldName = FieldPath.nameof<SimpleRec>("name");
        let value3 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnName, (fieldName: string) => true);
        expect(value3).toBe("Earl");

        viewState.viewRecManager.descriptionOrNameFieldName = undefined;
        viewState.viewRecManager.totalingFieldNames = [FieldPath.nameof<SimpleRec>("quantity")];
        let value4 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnQty, (fieldName: string) => true);
        expect(value4).toBe("88");

    });
    
    

});
