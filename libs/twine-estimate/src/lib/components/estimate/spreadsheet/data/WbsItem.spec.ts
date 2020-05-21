import { Estimate } from "./Estimate"
import { WbsItem, WbsItemGroupRow } from './WbsItem';
import { EstimateDataSource } from './EstimateDataSource';
import { FieldPath } from '../field/FieldPath';
import { WbsItemAndFieldName } from "./EstimateItem";
import { EstimateFieldsLoader } from './EstimateFieldsLoader';
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { of } from "rxjs";
import { async, TestBed } from "@angular/core/testing";

// TODO: Move to a better place
export class TranslocoHelper {
    static getServiceStub() {
        return { provide: TranslocoService, useFactory: () => TranslocoHelper.serviceStub };
    }

    static createEstimate() {
        return new Estimate("@test", "test estimate", TestBed.get(TranslocoService));
    }

    static translationEstimateFieldsLoader() {
        EstimateFieldsLoader.translation = TestBed.get(TranslocoService);
    }

    static setup(): Estimate {
        let estimate = TranslocoHelper.createEstimate();
        TranslocoHelper.translationEstimateFieldsLoader();
        return estimate;
    }

    static serviceStub: TranslocoService = <any>{
        translate() { },
        getActiveLang() {
            return '';
        },
        config: {
            availableLangs: ['ro-ro'],
            defaultLang: 'ro-ro',
            reRenderOnLangChange: false
        },
        langChanges$: of(),
        events$: of()
      };
}

describe('WbsItem', () => {
    let estimate: Estimate;
    let wbsItem: WbsItem;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule],
            providers: [TranslocoHelper.getServiceStub()]
        }).compileComponents();
    }));

    beforeEach(() => {
        estimate = TranslocoHelper.setup();
        EstimateDataSource.buildMockEstimate(estimate, 10);
    });

    it('default record', () => {
        wbsItem = WbsItem.defaultRecord();
    
        expect(wbsItem).toBeTruthy();
      
        expect(wbsItem.defaultObjectKeys().length).toBeTruthy();
    });

    it('parent check', () => {
        let trans:TranslocoService;
        let estimate = new Estimate("@test", "test estimate",trans);
        EstimateDataSource.buildMockEstimate(estimate);
        let parentcount = 0;
        let wbsItems = estimate.wbsItems.getAll();
        wbsItems.forEach(wi => {
            let parent = wi.parentWbsItem;
            if (parent)
                ++parentcount;

        });
        //expect(parentcount).toBeGreaterThan(0);
        expect(wbsItems.length).toBeGreaterThan(0);
    });

    it('isUnassignedField', () => {
        let trans:TranslocoService;
        let estimate = new Estimate("@test", "test estimate",trans);
        EstimateDataSource.buildMockEstimate(estimate);
    
        let wbsItems = estimate.wbsItems.getAll();
        wbsItem = wbsItems[0] as WbsItem;
        let wbsItemUnassigned = WbsItem.createUnassignedWbsItem("", "", wbsItem.wbsType) as WbsItem;

        wbsItem.parentWbsItem = wbsItemUnassigned;
        let result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>("parentWbsItem"));
        expect(result).toBeTruthy();

        wbsItem.parentWbsItem = undefined;//wbsItems[1] as WbsItem;
        result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>("parentWbsItem"));
        expect(result).toBeTruthy();

        wbsItem.parentWbsItem = new WbsItem("", "");
        result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>("parentWbsItem"));
        expect(result).toBeFalsy();
    });


    it('createUnassignedWbsItem', () => {
        let trans:TranslocoService;
        let estimate = new Estimate("@test", "test estimate",trans);
        EstimateDataSource.buildMockEstimate(estimate);
    
        let wbsItems = estimate.wbsItems.getAll();
        wbsItem = wbsItems[0] as WbsItem;
        let wbsItemUnassigned = WbsItem.createUnassignedWbsItem("", "", wbsItem.wbsType) as WbsItem;
        expect(wbsItemUnassigned).toBeTruthy();

        // wbsItemUnassigned = WbsItem.createUnassignedWbsItem("", "", undefined) as WbsItem;
        // expect(wbsItemUnassigned).toBeFalsy();
    });

    it('codeAndName', () => {
       
        let wbsItem = new WbsItem("", "");

        expect(wbsItem.codeAndName).toBe("\t");

        wbsItem.code = "1";

        expect(wbsItem.codeAndName).toBe("1\t");
             
        wbsItem.code = "";
        wbsItem.name = "2";

        expect(wbsItem.codeAndName).toBe("\t2");

           
    });

    it('one liners', () => {
       
        let wbsItem = new WbsItem("", "");

        expect(wbsItem.codeAndName).toBe("\t");

        wbsItem.code = "1";

        expect(wbsItem.codeAndName).toBe("1\t");
             
        wbsItem.code = "";
        wbsItem.name = "2";

        expect(wbsItem.codeAndName).toBe("\t2");


           
    });


    it('recalcOnFieldChange', () => {
        let recs = estimate.wbsItems.getAll();
        let wbsItem = recs[0] as WbsItem;

        wbsItem.quantity = 3;
        wbsItem.unitCost = 4;
        wbsItem.total = 0;
        wbsItem.recalcOnFieldChange(WbsItem.nameof("quantity"), undefined, undefined);
        expect(wbsItem.total).toBe(12);

        wbsItem.quantity = 3;
        wbsItem.unitCost = 4;
        wbsItem.total = 0;
        wbsItem.recalcOnFieldChange(WbsItem.nameof("unitCost"), undefined, undefined);
        expect(wbsItem.total).toBe(12);

        wbsItem.quantity = 3;
        wbsItem.unitCost = 0;
        wbsItem.total = 24;
        wbsItem.recalcOnFieldChange(WbsItem.nameof("total"), undefined, undefined);
        expect(wbsItem.unitCost).toBe(8);

        wbsItem.quantity = 0;
        wbsItem.unitCost = 0;
        wbsItem.total = 12;
        wbsItem.recalcOnFieldChange(WbsItem.nameof("total"), undefined, undefined);
        expect(wbsItem.quantity).toBe(1);
        expect(wbsItem.unitCost).toBe(12);
    });

    it('fieldChangeAllowed', () => {
        let recs = estimate.wbsItems.getAll();
        let item = recs[0] as WbsItem;

        // Just use all methods to inc. branches
        // TODO: Better way
        expect(item.fieldChangeAllowed(WbsItem.nameof("quantity"))).toBeTruthy();
        expect(item.fieldChangeAllowed(WbsItem.nameof("unitCost"))).toBeTruthy();
        expect(item.fieldChangeAllowed(WbsItem.nameof("total"))).toBeTruthy();
    });


});