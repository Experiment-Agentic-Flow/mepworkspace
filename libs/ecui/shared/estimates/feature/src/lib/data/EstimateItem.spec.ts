import { EstimateItem, EstimateItemGroupRow, EstimateItemParentHeader, EstimateItemParentFooter } from './EstimateItem';
import { Estimate } from "./Estimate"
import { CostItem, CostItemBase } from "./CostItem"
import { WbsItem } from "./WbsItem"
import { EstimateDataSource } from './EstimateDataSource';
import { EstimatingEntity } from './TwineRec';
import { WbsLink } from './WbsLink';
import { ChangeMethod, DataType, FieldPath, RepositoryById } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { waitForAsync, TestBed } from "@angular/core/testing";
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { of } from 'rxjs';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula, FormulaDto} from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasModule } from "@hcworkspace/ecui/shared/formulas/feature";
import { AddSubtractZero, ViewGroupEndRow, ViewGroupRow, ViewRecGroupType, ViewSortInfo } from '@hcworkspace/ecui/ui-common';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { WbsType } from './WbsType';
import { WbsHierarchy } from './WbsHierarchy';
import { TypeId } from './TypeId';
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";

describe('EstimateItem', () => {
    let estimate: Estimate;
    let estimateItem: EstimateItem;

    const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

    const ftDto = new UnitDto();
    ftDto.code = 'ft';
    ftDto.name = 'Feet';
    ftDto.unitTypeId = '1';

    const ydDto = new UnitDto();
    ydDto.code = 'yd';
    ydDto.name = 'Yards';
    ydDto.unitTypeId = '1';

    const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes([ftDto, ydDto], [unitTypeDto], 'Number');

    const formulaServiceStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
    };

    const formulaRepositoryStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
    };

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
                TranslocoTestingModule,
                FormulasModule
            ],
            providers: [
                TranslocoHelper.provide(),
                { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
                { provide: FormulaService, useFactory: () => formulaServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        estimate = new Estimate("", "");
        EstimateDataSource.buildMockEstimate(estimate);
        estimate.units = repositoryByKeyForUnits;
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
        expect(EstimateItem.defaultRecord()).toBeDefined();
        EstimateItem.resetDefaults();
        expect(EstimateItem.defaultObject()).toBeDefined();
        
        let subject = new EstimateItem('eid', 'id');
        EstimateItem.resetDefaults();
        expect(subject.defaultObjectKeys()).toBeDefined();
    });

    it('takeoffMultipilier', () => {
        estimateItem = new EstimateItem(estimate.id, "testid");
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
        EstimateDataSource.buildMockEstimate(estimate);
        const recs = estimate.estimateItems.getAll();

        const item = recs[0];
        item.setFieldValue(FieldPath.nameof<EstimateItem>("takeoffQuantity"), 0);

        const costItems = item.getCostItemsAsArray();
        item.completeCostItems();

        item.getCostItemsAsArray()[0].rate = undefined;
        item.completeCostItems();

        costItems.forEach(ci => {
            ci.conversion = 0;
            ci.unitCost = 0;
            ci.rate = 0;
            ci.quantity = 0;
        });

        if (costItems.length) {
            const ci = costItems[0];
            ci.conversion = 10;
            ci.unitCost = 0;
            ci.rate = 20;
            ci.quantity = 0;
        }

        item.setFieldValue(FieldPath.nameof<EstimateItem>("total"), 0);
        expect(item.total).toEqual(0);

        const costType = estimate.costTypes.getAll()[0];
        const fieldName = EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything";
        item.setFieldValue(fieldName, 0);
        item.setFieldValue(EstimateItem.nameof("costItemsByCode") + ".None.anything", 0);

        item.costItemsByCode[costType.code] = undefined;
        item.setFieldValue(fieldName, 0);
    });

    it('remove/add repo item WbsItem', () => {
        const recs = estimate.estimateItems.getAll();

        const item = recs.firstOrDefault(i => i.getWbsItemsAsArray().length > 0);
        const wbsItems = item.getWbsItemsAsArray();

        // Coverage
        const wbsItem = wbsItems[0];
        wbsItem.wbsType.code = undefined;
        item.removeWbsItemByCode(wbsItem);
        item.updateWbsItemByCode(wbsItem);

        wbsItem.wbsType = undefined;
        item.removeWbsItemByCode(wbsItem);
    });

    it('to dto', () => {
        const recs = estimate.estimateItems.getAll();

        const subject = recs[0];
        estimate.wbsTypes.getAll()[2].wbsHierarchy = undefined;
        let dto = subject.toDto();

        const dtoExpected: string = dto[EstimateItem.nameof("description")];
        expect(subject.description).toEqual(dtoExpected);

        subject.costs = {['code']:new CostItemBase('est1','1')};
        subject.wbsItemsByCode= {['wbs']: new WbsItem('est1','1')};
        dto = subject.toDto();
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
        const recs = estimate.estimateItems.getAll();

        const subject = recs[0];
        subject.description = undefined;
        const dto = subject.toDto(true);

        // tslint:disable-next-line: prefer-const
        let dtoExpected;
        expect(subject.description).toEqual(dtoExpected);

        const viewRowEnd = new ViewGroupEndRow();
        viewRowEnd.toggleCollapsed();
        expect(viewRowEnd.isGroupRow).toBeTruthy();
        expect(viewRowEnd.isCollapsableGroupRow).toBeFalsy();
        viewRowEnd.groupHeaderRow = new ViewGroupRow();
        viewRowEnd.toggleCollapsed();
        expect(viewRowEnd.groupHeaderRow.isCollapsed).toBeFalsy();
    });

    it('to dto sparse', () => {
        const recs = estimate.estimateItems.getAll();

        const subject = recs[0];
        let dto = subject.toDto();

        const dtoExpected: string = dto[EstimateItem.nameof("description")];

        subject.costItemsByCode = undefined;
        dto = subject.toDto();

        expect(subject.description).toEqual(dtoExpected);
    });

/*
    xit('from dto fix takeoffUnit', () => {
        let subject = new EstimateItem("", "");
        let dto = subject.toDto();

        subject.takeoffUnit = "";
        dto["takeoffUnit"] = "ft"; // name has wrong case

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
        const recs = estimate.estimateItems.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        subject.description = "goodbye";
        dto[EstimateItem.nameof("description")] = "hello";

        subject.fromDto(dto, false);
        expect(subject.description).toEqual("hello");

        // subject.takeoffUnit = '15';
        // dto = subject.toDto();
        // subject.fromDto(dto, false);

        // subject.takeoffUnit = undefined;
        // dto = subject.toDto();
        // dto['takeoffUnit'] = undefined;
        // subject.fromDto(dto, false);
        // expect(subject.takeoffUnit).toEqual('');
        //expect(subject.description).toEqual("hello");
    });


    it('from dto undefined', () => {
        const recs = estimate.estimateItems.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        subject.description = "goodbye";
        dto[EstimateItem.nameof("description")] = undefined;
        subject.fromDto(dto, false);
        expect(subject.description).toEqual("");
    });

    it('from dto undefined sparse', () => {
        const recs = estimate.estimateItems.getAll();

        const subject = recs[0];
        const dto = subject.toDto();

        subject.description = "goodbye";
        dto[EstimateItem.nameof("description")] = undefined;
        subject.fromDto(dto, true);
        expect(subject.description).toEqual("goodbye");
    });

    it('createCostItem', () => {
        const recs = estimate.estimateItems.getAll();
        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        expect(item.createCostItem(undefined)).toBeUndefined();

        const costType = estimate.costTypes.getAll()[0];
        const backup = item.estimate;
        item.estimate = undefined;
        expect(item.createCostItem(costType)).toBeUndefined();

        item.estimate = backup;
        expect(item.createCostItem(costType)).toBeDefined();

        let clone = item.clone();
        clone.id = "2";

        // else path
        item.costItemsByCode = undefined;
        item.wbsItemsByCode = undefined;
        clone = item.clone();
    });

    it('recalcOnFieldChange', () => {
        const recs = estimate.estimateItems.getAll();
        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        
        // costItemsByCode
        item.recalcOnFieldChange('costItemsByCode.Labor.quantity', 2, 1);
        // else path
        item.takeoffQuantityAdjusted = 1;
        item.recalcOnFieldChange('costItemsByCode.Labor.quantity', 2, 1);
        item.recalcOnFieldChange('costItemsByCode.code.unit', 2, 1);

        // takeoffQuantityXXX
        item.takeoffQuantity = 0;
        item.takeoffQuantityMultiplier = 1;
        item.takeoffQuantityAdjusted = 1;
        item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), undefined, 0);
        expect(item.takeoffQuantity).toEqual(1);

        item.takeoffQuantityMultiplier = 0;
        item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), undefined, 0);
        expect(item.takeoffQuantityAdjusted).toEqual(0);

        item.takeoffQuantity = 0;
        item.takeoffQuantityMultiplier = 1;
        item.takeoffQuantityAdjusted = 1;
        item.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantityMultiplier"), undefined, 0);
        expect(item.takeoffQuantityAdjusted).toEqual(0);
    });

    it('recalcOnTotalChange', () => {
        const recs = estimate.estimateItems.getAll();
        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        const noCost = recs.firstOrDefault(i => i.getCostItemsAsArray().length === 0);

        item.total = 1;
        item.takeoffQuantityAdjusted = 0;
        let result = item.recalcOnTotalChange("total");
        expect(result).toBeDefined();
        item.recalcOnTotalChange("totalUnitCost");

        Object.keys(item.costItemsByCode).forEach(key => item.costItemsByCode[key].totalAdjusted = 0);
        item.recalcOnTotalChange("totalUnitCost");

        if (noCost) {
            noCost.total = 1;
            noCost.takeoffQuantityAdjusted = 0;
            noCost.recalcOnTotalChange("total");
        }

        spyOn(item, 'getCostItemsAsArray').and.throwError('error');
        item.recalcOnTotalChange("totalUnitCost");

        item.estimate = undefined;
        try {
            item.recalcOnTotalChange("totalUnitCost");
        } catch {}

        EstimateItem.addCostChangesToChanges(undefined, undefined, undefined);
        EstimateItem.addCostChangesToChanges(undefined, new CostItem('', ''), undefined);
    });

    it('recalcOnTotalChange aka recalcOnFieldChange', () => {
        const recs = estimate.estimateItems.getAll();
        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);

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
        const costItem = costItems.firstOrDefault(ci => ci.total !== 0);

        // TODO: Fix it
        //expect(costItem).toBeTruthy();

        /*const fnUnitCost = EstimateItem.composeCostItemFieldName(costItems[0], CostItem.nameof("unitCost"));
        expect(fnUnitCost).toBeTruthy();
        if (costItem) {
            costItem.unitCost = 99;
            item.recalcOnFieldChange(fnUnitCost, undefined, costItem.unitCost);
        }*/

        costItem.rate = 1;
        item.recalcOnFieldChange(EstimateItem.nameof("takeoffUnit"), 'ft', 'yd');
        item.recalcOnFieldChange(EstimateItem.nameof("totalUnitCost"), undefined, item.total);
        EstimateItem.recalcOnFieldChange(item, EstimateItem.nameof("takeoffUnit"), 'ft', 'yd');
    });

    it('repairInconsistentCalculations',()=>{
        const recs = estimate.estimateItems.getAll();
        const costType = estimate.costTypes.getAll()[0];

        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        item.costItemsByCode[costType.code] = new CostItem("", "");
        item.total = 5;
        item.totalUnitCost = 10;

        item.repairInconsistentCalculations();

        expect(item.totalingFields.length).toBeTruthy();
    });

    it('fieldChangeRequiresRecalc',()=>{
        const recs = estimate.estimateItems.getAll();
        const codeFieldName = EstimateItem.nameof("code");
        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        expect(item.fieldChangeRequiresRecalc(codeFieldName)).toBeFalsy();
        expect(item.fieldChangeRequiresRecalc('total')).toBeTruthy();

        const estimateEntity = new EstimatingEntity(estimate,'1','1')
        expect(EstimateItem.fieldChangeRequiresRecalc(estimateEntity,codeFieldName)).toBeFalsy();
        expect(EstimateItem.fieldChangeRequiresRecalc(estimateEntity,'total')).toBeTruthy();
    });
    
    it('fieldChangeAllowed', () => {
        const recs = estimate.estimateItems.getAll();
        const item = recs[0];

        expect(item.fieldChangeAllowed('code', ChangeMethod.CellEdit)).toBeTruthy();
    });

    it('isUnassignedField',() => {
        const recs = estimate.estimateItems.getAll();
        const item = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        item.description = 'item';

        item.copyFieldValue(item,'description');
        expect(item.isUnassignedField('description')).toBeFalsy();
        item.description = undefined;

        expect(item.isUnassignedField('wbsItemsByCode.Task.code')).toBeTruthy();
    });

    it('Copy field value',()=>{
        const recs = estimate.estimateItems.getAll();
        const itemSrc = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
        const itemDst = recs[1];

        itemSrc.description = 'item';
        itemDst.description = 'test';
        itemDst.copyFieldValue(itemSrc,'description');
        expect(itemDst.description).toEqual(itemSrc.description);

        itemSrc.description = 'item';
        itemDst.description = 'test';
        EstimateItem.copyFieldValueFromTo(itemDst,itemSrc,'description');
        expect(itemDst.description).toEqual(itemSrc.description);
        
        const wbsType = estimate.wbsTypes.getAll()[0];
        const fieldName = EstimateItem.nameof("wbsItemsByCode") + "." + wbsType.code + ".anything";
        EstimateItem.orderOverride(itemDst, fieldName, DataType.String, 0);
        
        itemDst.wbsItemsByCode[wbsType.code] = undefined;
        EstimateItem.orderOverride(itemDst, fieldName, DataType.String, 0);
        EstimateItem.copyFieldValueFromTo(itemDst, itemSrc, fieldName);
    })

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

    //TODO FIX: TypeError: Cannot read property 'costItemsByCode' of null
    xit('recalcOnFieldChange - cost', () => {
        const recs = estimate.estimateItems.getAll();
        const laborItem = recs.firstOrDefault(r => r.costItemsByCode["Labor"] !== undefined && r.getCostItemsAsArray().length === 1);
        const laborCostItem = laborItem.costItemsByCode["Labor"];

        laborCostItem.clearCalculationValues();
        laborItem.takeoffQuantity = 0;
        laborItem.takeoffQuantityMultiplier = 1;
        laborItem.takeoffQuantityAdjusted = 0;

        /*const fnRate = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("rate"));
        const fnConversion = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("conversion"));
        const fnConversionAdj = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("conversionAdjusted"));
        const fnQuantity = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("quantity"));
        const fnUnitCost = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("unitCost"));

        // test changing rate
        laborCostItem.rate = 20;
        laborItem.recalcOnFieldChange(fnRate, undefined, laborCostItem.rate);
        laborCostItem.conversion = 5;
        laborItem.recalcOnFieldChange(fnConversion, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate*laborCostItem.conversion);*/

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
        const recs = estimate.estimateItems.getAll();

        const item = recs[0];

        let cis = item.getCostItemsAsArray();
        expect(cis.length).toBeGreaterThan(0);

        item.costItemsByCode = undefined;
        cis = item.getCostItemsAsArray();
        expect(cis.length).toBe(0);
    });

    it('getCostItemAndFieldName', () => {

        const recs = estimate.estimateItems.getAll();
        const item = recs[0];
        const costType = estimate.costTypes.getAll()[0];

        // must have more than two parts
        let found = item.getCostItemAndFieldName("dummy.dummy");
        expect(found).toBeFalsy();

        // first part shoule be costItemsByCode
        found = item.getCostItemAndFieldName("dummy.dummy.dummy");
        expect(found).toBeFalsy();

        // first part costItemsByCode
        found = item.getCostItemAndFieldName(EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything");
        expect(found).toBeTruthy();

        item.costItemsByCode = undefined;
        item.getCostItemAndFieldName(EstimateItem.nameof("costItemsByCode") + "." + costType.code + ".anything");
    });

    it('getCostItemAndTypeFromFieldName', () => {

        const recs = estimate.estimateItems.getAll();
        const item = recs[0];
        const costType = estimate.costTypes.getAll()[0];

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

        const recs = estimate.estimateItems.getAll();
        const item = recs[0];
        const wbsType = estimate.wbsTypes.getAll()[0];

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

        const recs = estimate.estimateItems.getAll();
        const item = recs[0];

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

    /*it('composeCostItemFieldName, composeWbsItemFieldName', () => {
        const recs = estimate.estimateItems.getAll();
        const item = recs[0];
        const costItems = item.getCostItemsAsArray();
        //const wbsItems = item.getWbsItemsAsArray();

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
    });*/

    it('one liners', () => {

        const recs = estimate.estimateItems.getAll();
        const item = recs[0];

        expect(item.code).toBeTruthy();
        expect(item.orderFieldName).toBeTruthy();
        expect(item.getChildItems()).toBeTruthy();
        expect(item.hasChildItems).toBeFalsy();
        expect(item.typeDisplayName).toBeTruthy();
        //expect(item.displayCode).toBeTruthy();
        //expect(EstimateItem.getWbsItemsByCodeFieldName()).toBeTruthy();
        //expect(EstimateItem.getCostItemsByCodeFieldName()).toBeTruthy();

        item.childItems = [];
        expect(item.hasChildItems).toBeFalsy();
    });

    it('initializeCalculationValues',()=>{
        const recs = estimate.estimateItems.getAll()[0];

        recs.takeoffQuantity = 15;
        recs.takeoffQuantityMultiplier = 1;
        EstimateItem.initializeCalculationValues(recs);

        expect(recs.takeoffQuantityAdjusted).toEqual(15);

        recs.takeoffQuantityMultiplier = 0;
        recs.takeoffQuantity = undefined;
        EstimateItem.initializeCalculationValues(recs);
        expect(recs.takeoffQuantityAdjusted).toEqual(0);
    });

    it('assignWbsItemByWbsTypeCode',()=>{
        const recs = estimate.estimateItems.getAll();
        const item = recs[0];
        const wbsType = estimate.wbsTypes.getAll()[0];
        const wbsItem = item.getWbsItemsAsArray()[0];

        if (wbsType && wbsItem) {
          item.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
          expect(item.hasWbsItemByWbsTypeCode(wbsType.code)).toBeTruthy();
          expect(item.getWbsItemByWbsTypeCode(wbsType.code)).toEqual(wbsItem);
        }

        if (wbsType) {
            item.assignWbsItemByWbsTypeCode(wbsType.code, undefined);

            const parent = <any>{ wbsType: { code: 'parentCode'} };
            const child = <any>{
                wbsType: { code: 'childCode'},
                parentWbsItem: parent
            };
            item.assignWbsItemByWbsTypeCode(wbsType.code, child);
        }
    })

    it('loadFromWorkBreakDownIds',()=>{
        const rec = estimate.estimateItems.getAll()[0];
        const wbsType = estimate.wbsTypes.getAll()[0];
        const wbsItem = estimate.wbsItems.getAll()[0];
        rec.takeoffQuantity = 15;
        rec.workBreakDownIds = {[wbsType.code]: wbsItem.id};

        rec.loadFromWorkBreakDownIds();

        expect(rec.getFieldValue('takeoffQuantity')).toEqual(15);
    });

    it('Coverage - formulaName', () => {
        estimateItem = new EstimateItem(estimate.id, "testid");
        expect(estimateItem.formulaName).toBeDefined();

        estimateItem.formulaId = '1';
        expect(estimateItem.formulaName).toBeDefined();

        estimateItem.estimate = estimate;
        estimateItem.id = '0123456789';
        expect(estimateItem.formulaName).toBeUndefined();

        const formula = new Formula()
        formula.id = estimateItem.formulaId;
        formula.name = 'Formula1';

        estimate.formulaRepository = new RepositoryById<Formula>();
        estimate.formulaRepository.load([formula]);

        spyOn(estimate.formulaRepository, 'getById').and.returnValue(formula as any);
        expect(estimateItem.formulaName).toBeDefined();
        expect(estimateItem.formulaName).toBeDefined();
    });

    it('Coverage - others', () => {
        ['quantity', 'quantityAdjusted', 'total', 'totalAdjusted'].forEach(name => {
            expect(EstimateItem.isForceQuantityCostFieldName(name)).toBeTruthy();
        });

        estimateItem = new EstimateItem(estimate, "testid");
        const dummy1 = estimateItem.isAssemblyHeaderOrFooter;
        const dummy2 = estimateItem.isAssemblyFooter;

        estimateItem.childItems = undefined;
        const dummy3 = estimateItem.hasChildItems;

        expect(EstimateItem.getAndSplitWbsItemFieldName('a.b')).toBeFalsy();
        expect(EstimateItem.getAndSplitCostItemFieldName('a.b')).toBeFalsy();

        expect(new EstimateItem('id', "testid").totalingFields).toBeDefined();

        EstimateItem.viewRowCreate(estimateItem, undefined, undefined);
        EstimateItem.viewRowCreate(new EstimateItemParentHeader('eid', 'id'), undefined, undefined);
        const footer = new EstimateItemParentFooter('eid', 'id');
        EstimateItem.viewRowCreate(footer, undefined, undefined);
        footer.fieldChangeAllowed(undefined, ChangeMethod.CellEdit);

        const wbsType = new WbsType(estimate.id, 'id', 'UniFormat', 'UniFormat');
        const wbsHierarchy = new WbsHierarchy(estimate.id, wbsType.id, wbsType.name, wbsType.code);
        wbsHierarchy.wbsTypes = [wbsType];
        estimate.wbsHierarchies.add(wbsHierarchy);

        estimateItem.getLowestWbsItemsByCodeFieldName('wbsItemsByCode.UniFormat_3#UniFormat.code');
        estimateItem.getLowestWbsAssignmentFromFieldName('wbsItemsByCode.UniFormat_3#UniFormat.code');
    });
});

describe(EstimateItemGroupRow.name, () => {
    let estimate: Estimate;
    let record: EstimateItemGroupRow;
    const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

    const ftDto = new UnitDto();
    ftDto.code = 'ft';
    ftDto.name = 'Feet';
    ftDto.unitTypeId = '1';

    const ydDto = new UnitDto();
    ydDto.code = 'yd';
    ydDto.name = 'Yards';
    ydDto.unitTypeId = '1';

    const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes([ftDto, ydDto], [unitTypeDto], 'Number');

    beforeEach(() => {
        estimate = new Estimate("", "");
        estimate.units = repositoryByKeyForUnits;

        EstimateDataSource.buildMockEstimate(estimate);
        record = new EstimateItemGroupRow(estimate, '1');
    });

    it('totalsComplete',()=>{
        record.totalsComplete();
        expect(record.getFieldValue('takeoffQuantity')).toEqual(0);
        expect(record.getFieldValue('isTaxable')).toBeUndefined();
        
        const costType = estimate.costTypes.getAll()[0];
        let ci = record.createCostItem(costType);
        ci.conversion = 0;
        ci.unitCost = 0;
        ci.quantity = 0;
        
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

        // else path
        record.takeoffQuantityAdjusted = 1;
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

        record.getFieldValue(`costItemsByCode.none.quantity`);
    });

    it('set and get items',()=>{
        record.groupType = ViewRecGroupType.TailTotal;
        record.takeoffUnit = '15';
        record.takeoffQuantity = 10;
        record.takeoffQuantityMultiplier = 2;
        expect(record.takeoffUnit).toEqual('15');

        record.level = 0;
        record.sorts = [new ViewSortInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String)];
        expect(record.takeoffQuantity).toEqual(10);

        record.groupType = ViewRecGroupType.GrandTotal;
        expect(record.takeoffUnit).toBeUndefined();
        record.estimate.info = undefined;
        expect(record.takeoffQuantity).toEqual(10);
    });

    it('fieldChangeAllowed',()=>{
        const wbsItem = new WbsItem(record.estimate, "123");      

        expect(record.fieldChangeAllowed("level", ChangeMethod.CellEdit)).toBeFalsy();

        record.keyQuantityType = "";
        expect(record.fieldChangeAllowed("takeoffQuantity", ChangeMethod.CellEdit)).toBeFalsy();
        expect(record.fieldChangeAllowed("takeoffQuantityAdjusted", ChangeMethod.CellEdit)).toBeFalsy();
        expect(record.fieldChangeAllowed("takeoffUnit", ChangeMethod.CellEdit)).toBeFalsy();
        expect(record.fieldChangeAllowed("keyQuantityType", ChangeMethod.CellEdit)).toBeFalsy();
        
        record.getSortWbsItem = () => { return wbsItem};

        expect(record.fieldChangeAllowed("takeoffQuantity", ChangeMethod.CellEdit)).toBeTruthy();
        expect(record.fieldChangeAllowed("takeoffQuantityAdjusted", ChangeMethod.CellEdit)).toBeTruthy();
        expect(record.fieldChangeAllowed("takeoffUnit", ChangeMethod.CellEdit)).toBeTruthy();
        expect(record.fieldChangeAllowed("keyQuantityType", ChangeMethod.CellEdit)).toBeTruthy();

        record.keyQuantityType = "hello";
        expect(record.fieldChangeAllowed("takeoffQuantity", ChangeMethod.CellEdit)).toBeFalsy();
        expect(record.fieldChangeAllowed("takeoffQuantityAdjusted", ChangeMethod.CellEdit)).toBeFalsy();
        expect(record.fieldChangeAllowed("takeoffUnit", ChangeMethod.CellEdit)).toBeTruthy();
        expect(record.fieldChangeAllowed("keyQuantityType", ChangeMethod.CellEdit)).toBeTruthy();

    });

    it('addSubtractZeroTakeoffQuantity',()=>{
      const keyQuantityType = new KeyQuantityType();
      keyQuantityType.id = "123";
      keyQuantityType.name = "hello";
      estimate.keyQuantityTypes.add(keyQuantityType);

      const wbsItem = new WbsItem(record.estimate, "123");
      wbsItem.unit = "ft";
      wbsItem.keyQuantityType = "hello";
      
      const estimateItem = new EstimateItem(record.estimate, "abc");
      estimateItem.takeoffQuantity = 3;
      estimateItem.takeoffQuantityAdjusted = 3;
      estimateItem.takeoffQuantityMultiplier = 1;
      estimateItem.takeoffUnit = "ft";
      estimateItem.keyQuantityType = "123";

      record.getSortWbsItem = () => { return wbsItem};

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, undefined, AddSubtractZero.Zero);
      expect(record.takeoffQuantity).toBe(0);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(3);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(6);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(9);

      estimateItem.keyQuantityType = "123";
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Subtract);
      expect(record.takeoffQuantity).toBe(6);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, undefined, AddSubtractZero.Zero);
      estimate.keyQuantityTypes.removeById(keyQuantityType.id);
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(0);
    });

    it("should add or Subtract Zero TakeoffQuantity", () => {
        const keyQuantityType = new KeyQuantityType();
        keyQuantityType.id = "123";
        keyQuantityType.name = "hello";

        estimate.keyQuantityTypes.add(keyQuantityType);
        let estimateItem1 = new EstimateItem(record.estimate, "abc");
        estimateItem1.takeoffQuantity = 3;
        estimateItem1.takeoffQuantityAdjusted = 3;
        estimateItem1.takeoffQuantityMultiplier = 1;
        estimateItem1.keyQuantityType = "123";
        estimateItem1.takeoffUnit = "bag";

        const wbsItem = new WbsItem(record.estimate, "123");
        wbsItem.unit = "sqft";
        wbsItem.keyQuantityType = "hello";
        record.getSortWbsItem = () => { return wbsItem };

        EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem1, AddSubtractZero.Add);
        expect(estimateItem1.keyQuantityType).toEqual("hello");
        expect(record.takeoffQuantity).toBe(0);

        estimateItem1.keyQuantityType = "hello";
        expect(estimateItem1.keyQuantityType).toEqual("hello");

    });


    it('set and get items',()=>{
      record.groupType = ViewRecGroupType.TailTotal;
      record.takeoffUnit = '15';
      record.takeoffQuantity = 10;
      record.takeoffQuantityMultiplier = 2;
      expect(record.takeoffUnit).toEqual('15');

      record.level = 0;
      record.sorts = [new ViewSortInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String)];
      expect(record.takeoffQuantity).toEqual(10);

      record.groupType = ViewRecGroupType.GrandTotal;
      expect(record.takeoffUnit).toBeUndefined();
      record.estimate.info = undefined;
      expect(record.takeoffQuantity).toEqual(10);
  });

  });

describe(EstimateItemParentHeader.name, () => {
    let estimate: Estimate;
    let record: EstimateItemParentHeader;

    beforeEach(() => {
        estimate = new Estimate("", "");
        EstimateDataSource.buildMockEstimate(estimate);
        record = new EstimateItemParentHeader(estimate, '1');
    });

    it('fieldChangeAllowed', () => {
        expect(record.fieldChangeAllowed('level', ChangeMethod.CellEdit)).toBeFalsy();

        ['takeoffUnit', 'takeoffQuantity', 'takeoffQuantityAdjusted']
        .forEach(name => expect(record.fieldChangeAllowed(name, ChangeMethod.CellEdit)).toBeTruthy());

        const costType = estimate.costTypes.getAll()[0];
        record.createCostItem(costType);
        record.fieldChangeAllowed(`costItemsByCode.${costType.code}.conversionInverted`, ChangeMethod.CellEdit);
    });

    it('getFieldValue', () => {
        record.totalsComplete();
        expect(record.getFieldValue('isTaxable')).toBeUndefined();

        const costType = estimate.costTypes.getAll()[0];
        let ci = record.createCostItem(costType);
        ci.conversion = 0;
        ci.unitCost = 0;
        ci.quantity = 0;

        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

        // else path
        record.getFieldValue(`costItemsByCode.none.quantity`);

        record.takeoffQuantityAdjusted = 1;
        record.costItemsByCode['Labor'].quantity = 1
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();

        record.costItemsByCode['Labor'].conversionByUnitIsInverted = true;
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();

        expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
        expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();
    });
});