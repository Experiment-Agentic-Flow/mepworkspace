import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { ViewState } from './ViewState';
import { DefaultViewRecManager } from './DefaultViewRecManager';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './ViewRec';
import { ViewSortInfo, ViewConditionInfo, GroupMode } from './ViewInfo';
import { ConditionCriteria } from '../field/ConditionInfo';
import { DataType } from '../field/DataType';
import { FieldPath } from '../field/FieldPath';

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
  
  static recalcOnFieldChange(dataItem: SimpleRec, fieldName: string, oldValue: any, newValue: any): boolean {
    if (fieldName == FieldPath.nameof<SimpleRec>("quantity") || fieldName == FieldPath.nameof<SimpleRec>("unitCost"))
      dataItem.total = dataItem.quantity * dataItem.unitCost;
    else if (fieldName == FieldPath.nameof<SimpleRec>("quantity") || fieldName == FieldPath.nameof<SimpleRec>("unitCost"))
      dataItem.unitCost = dataItem.quantity ? dataItem.unitCost / dataItem.quantity : 0;

    return true;
  }
}


describe('ViewState', () => {
    let recs: SimpleRec[];
    let sorts: ViewSortInfo[];
    let sortName: ViewSortInfo;
    let sortQuantity: ViewSortInfo;
    let sortQuantityHeadTotals: ViewSortInfo;
    let condQty10: ViewConditionInfo;
 
    beforeEach(() => {
        //TestBed.configureTestingModule({})
  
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
        const viewState: ViewState = new ViewState(undefined);
        expect(viewState).toBeTruthy();
    });

    it('should be recalc total == unitcost * quantity', () => {
        const viewState: ViewState = new ViewState(undefined);
        let vrm = new DefaultViewRecManager("dummy");
        vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 8);
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("unitCost"), 3);

        viewState.userChangedField(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 100);

        expect(recs[0].total).toEqual(300);
    });

    it('setViewInfo', () => {
        const viewState: ViewState = new ViewState(undefined);
        let vrm = new DefaultViewRecManager("dummy");
        vrm.fieldChangeRecalcer = SimpleRec.recalcOnFieldChange;
        vrm.setViewRecs(recs);

        viewState.viewRecManager = vrm;
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 8);
        viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>("unitCost"), 3);

        viewState.userChangedField(recs[0], FieldPath.nameof<SimpleRec>("quantity"), 100);

        expect(recs[0].total).toEqual(300);
    });
    
    

});
