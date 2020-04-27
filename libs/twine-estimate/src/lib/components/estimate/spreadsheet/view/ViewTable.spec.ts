import { ViewTable } from './ViewTable';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './ViewRec';
import { ViewSortInfo, ViewConditionInfo,  GroupMode } from './ViewInfo';
import { ConditionCriteria } from '../field/ConditionInfo';
import { DataType } from '../field/DataType';
import { TestBed } from '@angular/core/testing';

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
  constructor(public id: string, public name: string, public quantity: number)
  { }
  
 }

describe('ViewTable', () => {
    let recs: SimpleRec[];
    let sorts: ViewSortInfo[];
    let sortName: ViewSortInfo;
    let sortQuantity: ViewSortInfo;
    let sortQuantityHeadTotals: ViewSortInfo;
    let condQty10: ViewConditionInfo;


 
    beforeEach(() => {
        //TestBed.configureTestingModule({})
  
        recs = [];
        recs.push({ id: "1", name: "hello5", quantity: 10 });
        recs.push({ id: "2", name: "hello4", quantity: 20 });
        recs.push({ id: "3", name: "hello2", quantity: 10 });
        recs.push({ id: "4", name: "hello3", quantity: 20 });
        recs.push({ id: "5", name: "hello1", quantity: 30 });

        condQty10 = new ViewConditionInfo("dummy", "quantity", "Quantity", DataType.Number, ConditionCriteria.EqualTo, 10);
        sortName = new ViewSortInfo("dummy", "name", "name", DataType.String, GroupMode.None);
        sortQuantity = new ViewSortInfo("dummy", "quantity", "Quantity", DataType.Number, GroupMode.None);
        sortQuantityHeadTotals = new ViewSortInfo("dummy", "quantity", "Quantity", DataType.Number, GroupMode.HeadTotals);
        sorts = [];
    });

    it('should be created', () => {
        const viewTable: ViewTable = new ViewTable();
        expect(viewTable).toBeTruthy();
    });

    it('should add records', () => {
        const viewTable: ViewTable = new ViewTable();
    
        viewTable.setViewRecs("dummy", recs, undefined, undefined);

        expect(viewTable.getViewRecs().length).toEqual(recs.length);
    });

    it('should create rows', () => {
        const viewTable: ViewTable = new ViewTable();
    
        viewTable.setViewRecs("dummy", recs, undefined, undefined);
        let rows = viewTable.createRows();

        expect(rows.length == recs.length).toBeTruthy();

        expect(rows[0].dataItem).toEqual(recs[0]);

    });

    it('should sort rows by string field then number', () => {
        const viewTable: ViewTable = new ViewTable();
    
        viewTable.setViewRecs("dummy", recs, undefined, undefined);
        let rows = viewTable.createSortedAndGroupedRows([sortName, sortQuantity], []);

        expect(rows.length).toEqual(recs.length);

        expect(rows[0].dataItem.name).toEqual("hello1");

    });
  
    it('should sort rows by number field then string', () => {
        const viewTable: ViewTable = new ViewTable();
    
        viewTable.setViewRecs("dummy", recs, undefined, undefined);
        let rows = viewTable.createSortedAndGroupedRows([sortQuantity, sortName], []);

        expect(rows.length).toEqual(recs.length);

        expect(rows[0].dataItem.name).toEqual("hello2");

    });
 
    it('should apply a condition of qty == 10', () => {
        const viewTable: ViewTable = new ViewTable();
        viewTable.setViewRecs("dummy", recs, SimpleGroupRec.factory, undefined);
        let rows = viewTable.createSortedAndGroupedRows([sortName], [condQty10]);

        expect(rows.length).toEqual(2);

        expect(rows[0].dataItem.name).toEqual("hello2");

    });

    it('should create group totals', () => {
        const viewTable: ViewTable = new ViewTable();
    
        viewTable.setViewRecs("dummy", recs, SimpleGroupRec.factory, undefined);
        let rows = viewTable.createSortedAndGroupedRows([sortQuantityHeadTotals, sortName], []);

        expect(rows).toBeTruthy();
  
        // more to do
        //expect(rows.length).toEqual(recs.length+1);

        //expect(rows[0].dataItem.quantity).toEqual(90);

    });
});
