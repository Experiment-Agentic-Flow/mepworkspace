import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemBase, EstimateItemGroupRow } from './EstimateItem';
import { Estimate } from "./Estimate"
import { CostItem } from "./CostItem"
import { WbsItem } from "./WbsItem"
import { WbsItemLike } from "./WbsLike"
//import { WbsType } from "./WbsType"
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
//import { TranslocoTestingModule } from "@ngneat/transloco";
// import { async, TestBed } from "@angular/core/testing";
// import { TranslocoHelper } from './WbsItem.spec';

describe('EstimateItem', () => {
    let estimate: Estimate;
    let estimateItem: EstimateItem;

    // beforeEach(async(() => {
    //     TestBed.configureTestingModule({
    //         imports: [TranslocoTestingModule],
    //         providers: [TranslocoHelper.getServiceStub()]
    //     }).compileComponents();
    // }));

    beforeEach(() => {
        estimate = new Estimate("", "");//TranslocoHelper.setup();
        EstimateDataSource.buildMockEstimate(estimate);
    });

    it('should be created', () => {
        // no id given
        //estimateItem = new EstimateItem(estimate.id);
        //expect(estimateItem).toBeTruthy();

        // id given
        estimateItem = new EstimateItem(estimate.id, "testid");
        expect(estimateItem).toBeTruthy();
    });

    it('default record', () => {
        estimateItem = EstimateItem.defaultRecord();
    
        expect(estimateItem).toBeTruthy();
        expect(estimateItem.defaultObjectKeys().length).toBeTruthy();

    });

    it('takeoffMultipilier', () => {
        estimateItem = EstimateItem.defaultRecord();
        estimateItem.takeoffQuantityMultiplier = 0;
        estimateItem.unitTestAccessToInititalize();

        expect(estimateItem.takeoffQuantityMultiplier).toBe(1);

        estimateItem.takeoffQuantityMultiplier = 2;
        estimateItem.unitTestAccessToInititalize();
        expect(estimateItem.takeoffQuantityMultiplier).toBe(2);
    });    
/*
    it('initialize', () => {
        let ei = new EstimateItem("est-id", "ei.id");
    
        ei.unitTestAccessToInititalize();

        expect(ei.costItemsByCode).toBeTruthy();
        //expect(ei.wbsItemsByCode).toBeTruthy();
        //expect(ei.takeoffQuantityMultiplier).toBeTruthy();

        // second time, check else
        ei.unitTestAccessToInititalize();

        //expect(ei.costItemsByCode).toBeTruthy();
        //expect(ei.wbsItemsByCode).toBeTruthy();
        //expect(ei.takeoffQuantityMultiplier).toBeTruthy();

    });
  */  

    it('should recalc', () => {
        const viewState: ViewState = new ViewState(undefined);

        EstimateDataSource.buildMockEstimate(estimate);

        let recs = estimate.estimateItems.getAll();
    
        //viewState.setViewRecs("dummy", recs, EstimateItemGroupRow.factory);
    
        let item = recs[0];
        viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 0);

        let costItems = item.getCostItemsAsArray();

        costItems.forEach(ci => {
            ci.conversion = 0;
            ci.unitCost = 0;
            ci.rate = 0;
            ci.quantity = 0;
        });

        if (costItems.length) {
            let ci = costItems[0];
            ci.conversion = 10;
            ci.unitCost = 0;
            ci.rate = 20;
            ci.quantity = 0;
        }

        viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>("total"), 0);

        expect(item.total).toEqual(0);

        //viewState.overrideRecalOnFieldChange(EstimateItem.recalcOnFieldChange);
        //viewState.userChangedField(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 2000);

        //expect(item.total).toBeGreaterThan(0);    
    });

    it('should recalc', () => {
        const viewState: ViewState = new ViewState(undefined);

        let recs = estimate.estimateItems.getAll();
    
        //viewState.setViewRecs("dummy", recs, EstimateItemGroupRow.factory);
    
        let item = recs[0];
        viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 0);

        let costItems = item.getCostItemsAsArray();

        costItems.forEach(ci => {
            ci.conversion = 0;
            ci.unitCost = 0;
            ci.rate = 0;
            ci.quantity = 0;
        });

        if (costItems.length) {
            let ci = costItems[0];
            ci.conversion = 10;
            ci.unitCost = 0;
            ci.rate = 20;
            ci.quantity = 0;
        }

        viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>("total"), 0);

        expect(item.total).toEqual(0);

        //viewState.overrideRecalOnFieldChange(EstimateItem.recalcOnFieldChange);
        //viewState.userChangedField(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 2000);

        //expect(item.total).toBeGreaterThan(0);    
    });



    it('remove/add repo item WbsItem', () => {
        let recs = estimate.estimateItems.getAll();
    

    
        let item = recs.firstOrDefault(i => i.wbsItems.length > 0);
        let wbsItems: WbsItemLike[] = [];
        let repwbsitems = item.wbsItems.getAll();

        let ids = [];
    
        repwbsitems.forEach(w => {
            ids.push(w.id);
        });

        ids.forEach(id => {
            let wbsItem = item.wbsItems.getById(id);
            wbsItems.push(wbsItem);
            item.wbsItems.removeById(id);
        });
    
        expect(item.wbsItems.length).toEqual(0);

        wbsItems.forEach(w => {
            item.wbsItems.add(w);
        });

        expect(item.wbsItems.length).toEqual(wbsItems.length);

        //viewState.overrideRecalOnFieldChange(EstimateItem.recalcOnFieldChange);
        //viewState.userChangedField(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 2000);

        //expect(item.total).toBeGreaterThan(0);    
    });

    it('to dto', () => {
        let recs = estimate.estimateItems.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        let dtoExpected: string = dto[EstimateItem.nameof("description")];
        expect(subject.description).toEqual(dtoExpected);
    });
/*
    xit('to dto missing costItems dicts', () => {
        let subject = new EstimateItem(estimate.id, "");
        let fieldName = FieldPath.nameof<EstimateItemBase>("costs");

        subject.costItemsByCode = undefined;
        let dto = subject.toDto();
        let keys = Object.keys(dto[fieldName]);
        expect(keys.length).toBe(0);

        subject.costItemsByCode = { Labor: new CostItem("", "")};
        dto = subject.toDto();
        keys = Object.keys(dto[fieldName]);
        expect(keys.length).toBe(1);

    });

    xit('to dto missing wbsitems dicts', () => {
        let subject = new EstimateItem(estimate.id, "");
        let fieldName = FieldPath.nameof<EstimateItemBase>("workBreakDownIds");

        subject.wbsItemsByCode = undefined;
        let dto = subject.toDto();
        let keys = Object.keys(dto[fieldName]);
    
        expect(keys.length).toBe(0);

        subject.wbsItemsByCode = { MasterFormat_1: new WbsItem("", "") };
        dto = subject.toDto();
        keys = Object.keys(dto[fieldName]);
        
        expect(keys.length).toBe(1);

    });
    
    xit('to dto missing wbsitems dicts', () => {
        let subject = new EstimateItem(estimate.id, "");
        let fieldName = FieldPath.nameof<EstimateItemBase>("workBreakDownIds");

        subject.wbsItemsByCode = undefined;
        let dto = subject.toDto();
        let keys = Object.keys(dto[fieldName]);
    
        expect(keys.length).toBe(0);

        subject.wbsItemsByCode = { MasterFormat_1: new WbsItem("", "") };
        dto = subject.toDto();
        keys = Object.keys(dto[fieldName]);
        
        expect(keys.length).toBe(1);

    });
   */ 
    it('to dto sparse', () => {
        let recs = estimate.estimateItems.getAll();

        let subject = recs[0];
        subject.description = undefined;
        let dto = subject.toDto(true);

        let dtoExpected = undefined;
        expect(subject.description).toEqual(dtoExpected);
    });

    
    it('to dto sparse', () => {
        let recs = estimate.estimateItems.getAll();
        
        let subject = recs[0];
        let dto = subject.toDto();
            
        let dtoExpected: string = dto[EstimateItem.nameof("description")];
        expect(subject.description).toEqual(dtoExpected);
    });

/*
    xit('from dto fix takeOffUnit', () => {
        let subject = new EstimateItem("", "");
        let dto = subject.toDto();
        
        subject.takeoffUnit = "";
        dto["takeOffUnit"] = "ft"; // name has wrong case

        subject.fromDto(dto, false);
        expect(subject.takeoffUnit).toEqual("ft");

    });

    xit('from dto missing costs', () => {
        let subject = new EstimateItem("", "");
        
        let dto = subject.toDto();

        dto[FieldPath.nameof<EstimateItemBase>("costs")] = undefined;

        subject.fromDto(dto, false);
        expect(subject.costs).toBeTruthy();
    });

    xit('from dto missing workBreakDownIds', () => {
        let subject = new EstimateItem("", "");
        
        let dto = subject.toDto();

        dto[FieldPath.nameof<EstimateItemBase>("workBreakDownIds")] = undefined;

        subject.fromDto(dto, false);
        expect(subject.workBreakDownIds).toBeTruthy();
    });
*/

    it('from dto replace', () => {
        let recs = estimate.estimateItems.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        subject.description = "goodbye";
        dto[EstimateItem.nameof("description")] = "hello";

        subject.fromDto(dto, false);
        expect(subject.description).toEqual("hello");

    });


    it('from dto undefined', () => {
        let recs = estimate.estimateItems.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        subject.description = "goodbye";
        dto[EstimateItem.nameof("description")] = undefined;
        subject.fromDto(dto, false);
        expect(subject.description).toEqual("");
    });


    it('from dto undefined sparse', () => {
        let recs = estimate.estimateItems.getAll();
    
        let subject = recs[0];
        let dto = subject.toDto();
        
        subject.description = "goodbye";
        dto[EstimateItem.nameof("description")] = undefined;
        subject.fromDto(dto, true);
        expect(subject.description).toEqual("goodbye");
    

    });
  
    it('recalcOnTotalChange', () => {
        let recs = estimate.estimateItems.getAll();
    
        let item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
     
        item.takeoffQuantity = 0;
        item.takeoffQuantityMultiplier = 1;
        item.takeoffQuantityAdjusted = 0;

        item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, 0);
        let costItems = item.getCostItemsAsArray();

 
        costItems.forEach(ci => {
            ci.conversion = 0;
            ci.unitCost = 0;
            ci.rate = 0;
            ci.total = 0;
        });

        item.takeoffQuantity = 10;
        item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, item.takeoffQuantity);

        expect(item.total).toEqual(0);

        item.total = 20;
        item.recalcOnFieldChange(EstimateItem.nameof("total"), undefined, item.total);

        expect(item.total).toEqual(20);

        costItems = item.getCostItemsAsArray();

        let costItem = costItems.firstOrDefault(ci => ci.total != 0);


        expect(costItem).toBeTruthy();
     
        let fnUnitCost = EstimateItem.composeCostItemFieldName(costItems[0], CostItem.nameof("unitCost"));
        expect(fnUnitCost).toBeTruthy();
        
        if (costItem) {
            costItem.unitCost = 99;
            item.recalcOnFieldChange(fnUnitCost, undefined, costItem.unitCost);
        }


     
        //    (EstimateItem.nameof("takeoffQuantity"), undefined, 0);

     
        // recalcOnTotalChange(totalUnitPriceChanged: boolean): void {    

    });

    // it('fieldChangeAllowed', () => {
    //     let recs = estimate.estimateItems.getAll();
    //     let item = recs[0];


    // });

    // it('recalcOnFieldChange', () => {
    //     let recs = estimate.estimateItems.getAll();
    //     let item = recs[0];
    //     let unlikelyvalue = -1.23456789;

    //     // Just use all methods to inc. branches
    //     // TODO: Better way
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, unlikelyvalue)).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityMultiplier"), undefined, unlikelyvalue)).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), undefined, unlikelyvalue)).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("takeoffUnit"), undefined, "unlikelyvalue")).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("total"), undefined, unlikelyvalue)).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("totalUnitCost"), undefined, unlikelyvalue)).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("totalUnitCost"), undefined, unlikelyvalue)).toBeTruthy();
    //     // expect(item.recalcOnFieldChange(EstimateItem.nameof("totalUnitCost"), undefined, unlikelyvalue)).toBeTruthy();
    // });

    it('recalcOnFieldChange - cost', () => {
        let recs = estimate.estimateItems.getAll();
        let laborItem = recs.firstOrDefault(r => r.costItemsByCode["Labor"] != undefined && r.getCostItemsAsArray().length == 1);
        let laborCostItem = laborItem.costItemsByCode["Labor"];
      
        laborCostItem.clearCalculationValues();
        laborItem.takeoffQuantity = 0;
        laborItem.takeoffQuantityMultiplier = 1;
        laborItem.takeoffQuantityAdjusted = 0;

        let fnRate = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("rate"));
        let fnConversion = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("conversion"));
        let fnConversionAdj = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("conversionAdjusted"));        
        let fnQuantity = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("quantity"));
        let fnUnitCost = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("unitCost"));

        // test changing rate
        laborCostItem.rate = 20;
        laborItem.recalcOnFieldChange(fnRate, undefined, laborCostItem.rate);
        laborCostItem.conversion = 5;
        laborItem.recalcOnFieldChange(fnConversion, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate*laborCostItem.conversion);

        // test changing takeoff qty
        laborItem.takeoffQuantity = 7;
        laborItem.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), undefined, laborItem.takeoffQuantity);
        expect(laborCostItem.total).toBe(laborItem.takeoffQuantity*laborCostItem.unitCost);

        // test changing takeoff multiplier
        laborItem.takeoffQuantityMultiplier = 2;
        laborItem.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityMultiplier"), undefined, laborItem.takeoffQuantity);
        expect(laborItem.takeoffQuantityAdjusted).toBe(laborItem.takeoffQuantity*laborItem.takeoffQuantityMultiplier);        
        expect(laborCostItem.total).toBe(laborItem.takeoffQuantityAdjusted*laborCostItem.unitCost);      

        // test changing takeoff qty adjusted
        laborItem.takeoffQuantityAdjusted = 10;        
        laborItem.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), undefined, laborItem.takeoffQuantity);
        expect(laborItem.takeoffQuantity).toBe(laborItem.takeoffQuantityAdjusted/laborItem.takeoffQuantityMultiplier);        

        // test that itm totals align with cost totals
        expect(laborItem.totalUnitCost).toBe(laborCostItem.unitCost);        
        expect(laborItem.total).toBe(laborCostItem.total);        

        // test changing conversion
        /*
        laborCostItem.conversion = 11;
        laborItem.recalcOnFieldChange(fnConversion, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate * laborCostItem.conversionAdjusted);
        expect(laborCostItem.total).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);
        expect(laborCostItem.calculationIsConsistent).toBe(true);
       

        laborCostItem.conversionAdjusted += 3;
        laborItem.recalcOnFieldChange(fnConversionAdj, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate * laborCostItem.conversionAdjusted);
        expect(laborCostItem.total).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);
        expect(laborCostItem.calculationIsConsistent).toBe(true);


        // test changing quantity
        laborCostItem.quantity += 27;
        laborItem.recalcOnFieldChange(fnQuantity, undefined, laborCostItem.quantity);
        expect(laborCostItem.conversion).toBe(laborCostItem.quantity * laborItem.takeoffQuantityAdjusted);
        expect(laborCostItem.unitCost).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);
        expect(laborCostItem.calculationIsConsistent).toBe(true);

        // test changing unitCost
        laborCostItem.unitCost += 10;
        laborItem.recalcOnFieldChange(fnUnitCost, undefined, laborCostItem.unitCost);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate * laborCostItem.conversionAdjusted);
        expect(laborCostItem.calculationIsConsistent).toBe(true);
        */
    });

    
    it('getCostItemsAsArray', () => {
        let recs = estimate.estimateItems.getAll();
        
        let item = recs[0];
       
        let cis = item.getCostItemsAsArray();
        expect(cis.length).toBeGreaterThan(0);
        
        item.costItemsByCode = undefined;
        cis = item.getCostItemsAsArray();
        expect(cis.length).toBe(0);

    });

    it('getCostItemAndFieldName', () => {
       
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];
        let costType = estimate.costTypes.getAll()[0];

        // must have more than two parts 
        let found = item.getCostItemAndFieldName("dummy.dummy");
        expect(found).toBeFalsy();
    
        // first part shoule be costItemsByCode 
        found = item.getCostItemAndFieldName("dummy.dummy.dummy");
        expect(found).toBeFalsy();

        // first part costItemsByCode
        found = item.getCostItemAndFieldName(EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything");
        expect(found).toBeTruthy();
    
    });

    it('getCostItemAndTypeFromFieldName', () => {
       
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];
        let costType = estimate.costTypes.getAll()[0];

        // must have more than two parts 
        let found = item.getCostItemAndTypeFromFieldName("dummy");
        expect(found).toBeFalsy();
    
        // first part shoule be costItemsByCode 
        found = item.getCostItemAndTypeFromFieldName("dummy.dummy");
        expect(found).toBeFalsy();

        // first part costItemsByCode
        found = item.getCostItemAndTypeFromFieldName(EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything");
        expect(found).toBeTruthy();
    
        item.costItemsByCode[costType.code] = new CostItem("", "");
        found = item.getCostItemAndTypeFromFieldName(EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything");
        expect(found).toBeTruthy();


        found = item.getCostItemAndTypeFromFieldName(EstimateItem.nameof("costItemsByCode") + "." + "junk" + ".anything");
        expect(found.costItem).toBeFalsy();
           
        item.estimate = undefined;
        found = item.getCostItemAndTypeFromFieldName(EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything");
        expect(found).toBeFalsy();
           
    });

    // it('attachCostItem', () => {
       
    //     let recs = estimate.estimateItems.getAll();
    //     let item = recs[0];
    //     let costType = estimate.costTypes.getAll()[0];
    //     let costItem = new CostItem("", "");

    //     // no costtype
    //     let done = item.attachCostItem(costItem);
    //     expect(done).toBeFalsy();

    //     // normal case
    //     costItem.costType = costType;
    //     done = item.attachCostItem(costItem);
    //     expect(done).toBeTruthy();

    //     // auto correct costItemsByCode 
    //     item.costItemsByCode = undefined;
    //     done = item.attachCostItem(costItem);
    //     expect(done).toBeTruthy();

    //     // no estimate
    //     item.estimate = undefined;
    //     done = item.attachCostItem(costItem);
    //     expect(done).toBeFalsy();
    // });

    // it('attachWbsItem', () => {
       
    //     let recs = estimate.estimateItems.getAll();
    //     let item = recs[0];
    //     let wbsType = estimate.wbsTypes.getAll()[0];
    //     let wbsItem = new WbsItem("", "");

    //     // no wbstype
    //     let done = item.attachWbsItem(wbsItem);
    //     expect(done).toBeFalsy();

    //     // normal case
    //     wbsItem.wbsType = wbsType;
    //     done = item.attachWbsItem(wbsItem);
    //     expect(done).toBeTruthy();

    //     // auto correct wbsItemsByCode 
    //     item.wbsItemsByCode = undefined;
    //     done = item.attachWbsItem(wbsItem);
    //     expect(done).toBeTruthy();

    //     // no estimate
    //     item.estimate = undefined;
    //     done = item.attachWbsItem(wbsItem);
    //     expect(done).toBeFalsy();
    // });

    
    // it('getWbsItemByWbsType', () => {
       
    //     let recs = estimate.estimateItems.getAll();
    //     let item = recs[0];
    //     let costType = estimate.costTypes.getAll()[0];
    //     let costItem = new CostItem("", "");
    // });    

    it('getWbsItemAndFieldName', () => {
       
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];
        let wbsType = estimate.wbsTypes.getAll()[0];

        // must have more than two parts 
        let found = item.getWbsItemAndFieldName("dummy.dummy");
        expect(found).toBeFalsy();
    
        // first part shoule be wbsItemsByCode 
        found = item.getWbsItemAndFieldName("dummy.dummy.dummy");
        expect(found).toBeFalsy();

        // first part wbsItemsByCode
        found = item.getWbsItemAndFieldName(EstimateItem.nameof("wbsItemsByCode") + "." + wbsType.code + ".anything");
        expect(found).toBeTruthy();
    
        item.wbsItemsByCode = undefined;
        found = item.getWbsItemAndFieldName(EstimateItem.nameof("wbsItemsByCode") + "." + wbsType.code + ".anything");
        expect(found.wbsItem).toBeFalsy();

    });

    
    it('forceTakeoffQuantityToOne', () => {
       
        estimate.updateToDbEstimate = undefined;
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];

        item.takeoffQuantityMultiplier = 0;
        item.takeoffQuantity = 0;
        item.forceTakeoffQuantityToOne();
        expect(item.takeoffQuantity).toBeTruthy();

        item.takeoffQuantityMultiplier = undefined;
        item.takeoffQuantity = 0;
        item.forceTakeoffQuantityToOne();
        expect(item.takeoffQuantity).toBeTruthy();

        // item.estimate = undefined;
        // item.takeoffQuantity = 0;
        // item.forceTakeoffQuantityToOne();
        //  expect(item.takeoffQuantity).toBe(0);

    });    

    it('composeCostItemFieldName, composeWbsItemFieldName', () => {
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];
        let costItems = item.getCostItemsAsArray();
        let wbsItems = item.getWbsItemsAsArray();

        let fieldName = EstimateItem.composeCostItemFieldName(costItems[0], CostItem.nameof("unitCost"));
        let good = fieldName.startsWith(EstimateItem.nameof("costItemsByCode")) && fieldName.endsWith(CostItem.nameof("unitCost"));
        expect(good).toBeTruthy();
        
        fieldName = EstimateItem.composeWbsItemFieldName(wbsItems[0], WbsItem.nameof("code"));
        good = fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode")) && fieldName.endsWith(WbsItem.nameof("code"));
        expect(good).toBeTruthy();
    
        fieldName = EstimateItem.composeCostItemFieldName(undefined, CostItem.nameof("unitCost"));

        expect(fieldName).toBeFalsy();
        
        // fieldName = EstimateItem.composeWbsItemFieldName(undefined, WbsItem.nameof("code"));

        // expect(fieldName).toBeFalsy();
    
    
    });
    

       it('one liners', () => {
       
        let recs = estimate.estimateItems.getAll();
        let item = recs[0];

        expect(item.code).toBeTruthy();
        expect(item.orderFieldName).toBeTruthy();
        expect(item.getChildItems()).toBeTruthy();
        expect(item.hasChildItems).toBeFalsy();
        expect(item.typeDisplayName).toBeTruthy();
        expect(item.displayCode).toBeTruthy();
        expect(EstimateItem.getWbsItemsByCodeFieldName()).toBeTruthy();
        expect(EstimateItem.getCostItemsByCodeFieldName()).toBeTruthy();
           
    });    
});

