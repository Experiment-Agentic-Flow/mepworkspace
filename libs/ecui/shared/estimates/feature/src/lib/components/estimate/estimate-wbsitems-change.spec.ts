import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { EstimateWbsItemsChange } from './estimate-wbsitems-change';
import { EstimateDataSource } from '../../data/EstimateDataSource';
import { Estimate } from '../../data/Estimate';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateDataAccess } from '../../services/EstimateDataAccess';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';
import { WbsHierarchy, WbsItem, WbsType } from '../../data/wbs-hierarchy-type-item';
import { EstimateItem } from '../../data/EstimateItem';
import { WbsType as SystemWbsType, WbsItem as SystemWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
  
describe('EstimateWbsItemsChange', () => {
  let subject: EstimateWbsItemsChange;
  let estimate = new Estimate('@test', 'test estimate');
  let estimateDataAccess = new EstimateDataAccess(estimate, undefined, undefined, undefined, undefined, undefined);
  EstimateDataSource.buildMockEstimate(estimate, 10);
  let translation = { translate: (key) => { return key; } } as TranslocoService;
  let changeHelper = new EstimateChangeHelper(translation);

  beforeEach(() => {
    subject = new EstimateWbsItemsChange(estimateDataAccess, changeHelper)
  });

  it("should create", () => {
    expect(subject).toBeDefined();
  });

  it ("should deleteWbsItemFromEstimate", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsType(estimate, "345", "abc", "abc"), new WbsType(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new WbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);
    expect(estimate.wbsItems.length).toBe(1);

    const estimateItem = new EstimateItem(estimate, "890");
    estimate.estimateItems.add(estimateItem);
    estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);

    subject.estimateDataAccess = undefined;

    // invalid data
    subject.deleteWbsItemFromEstimate(undefined, "123");
    expect(estimate.wbsItems.length).toBe(1);
    subject.deleteWbsItemFromEstimate(estimate, "12345678");
    expect(estimate.wbsItems.length).toBe(1);

    subject.estimateDataAccess = new EstimateDataAccess(estimate, undefined, undefined, undefined, undefined, undefined);

    subject.deleteWbsItemFromEstimate(estimate, "567");
    expect(estimate.wbsItems.length).toBe(0);
  });

  it ("should deleteWbsItemFromEstimate not lowest laevl", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsType(estimate, "345", "abc", "abc"), new WbsType(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new WbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);
    expect(estimate.wbsItems.length).toBe(1);

    const wbsItemparent = new WbsItem(estimate, "parent_id", "wbsitem2", "wbsitem2", wbsHierarchy.wbsTypes[0]);
    estimate.wbsItems.add(wbsItemparent);

    wbsItem.parentWbsItem = wbsItemparent;

    expect(estimate.wbsItems.length).toBe(2);

    const estimateItem = new EstimateItem(estimate, "890");
    estimate.estimateItems.add(estimateItem);
    estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);

    subject.estimateDataAccess = new EstimateDataAccess(estimate, undefined, undefined, undefined, undefined, undefined);

    subject.deleteWbsItemFromEstimate(estimate, "parent_id");
    expect(estimate.wbsItems.length).toBe(0);
  });


  it ("should updateWbsItemInEstimate", () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsType(estimate, "345", "abc", "abc"), new WbsType(estimate, "456", "def", "def")]);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
    estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

    const wbsItem = new WbsItem(estimate, "567", "wbsitem", "wbsitem", wbsHierarchy.wbsTypes.last());
    estimate.wbsItems.add(wbsItem);

    const wbsType = new SystemWbsType();
    wbsType.id = "456";
    wbsType.code = "def";
    wbsType.name = "def";
    const wbs = new SystemWbsItem()
    wbs.id = "567";
    wbs.code = "hello";
    wbs.name = "Hello";
    wbs.wbsType = wbsType;

    // invalid data
    subject.updateWbsItemInEstimate(undefined, wbs);
    expect(wbsItem.name).toBe("wbsitem");
    
    subject.updateWbsItemInEstimate(estimate, wbs);
    expect(wbsItem.name).toBe("Hello");
    
  });

  it ("should addWbsItemToEstimate", () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, "123", 'hier', "hier", [new WbsType(estimate, "345", "abc", "abc"), new WbsType(estimate, "456", "def", "def")]);
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);
      expect(estimate.wbsItems.length).toBe(0);

      const wbs = new SystemWbsItem();

      // invalid item
      subject.addWbsItemToEstimate(undefined, wbs);
      expect(estimate.wbsItems.length).toBe(0);

      subject.addWbsItemToEstimate(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(0);

      wbs.code = "hello"
      wbs.name = "Hello"    
      wbs.wbsType = new SystemWbsType();
      wbs.wbsType.id = "456";
      wbs.wbsType.code = "wbstype";
      wbs.wbsType.name = "wbstype";

      subject.addWbsItemToEstimate(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(1);
    });
});
