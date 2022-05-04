import { Estimate } from './Estimate';
import { WbsItem, WbsItemCostTypeTotal, WbsItemGroupRow } from './WbsItem';
import { EstimateDataSource } from './EstimateDataSource';
//import { WbsItemAndFieldName } from "./EstimateItem";
import { EstimateFieldsLoader } from './EstimateFieldsLoader';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { waitForAsync, TestBed } from '@angular/core/testing';
import { EstimatingEntity } from './TwineRec';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/ui-common';

export class TranslocoHelper {
  static serviceStub: TranslocoService = <any>{
    translate() { return '' },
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

  static getServiceStub() {
    return { provide: TranslocoService, useFactory: () => TranslocoHelper.serviceStub };
  }

  static createEstimate() {
    return new Estimate('@test', 'test estimate');
  }

  static translationEstimateFieldsLoader() {
    EstimateFieldsLoader.translation = TestBed.inject(TranslocoService);
  }

  static setup(): Estimate {
    const estimate = TranslocoHelper.createEstimate();
    TranslocoHelper.translationEstimateFieldsLoader();
    return estimate;
  }
}

describe('WbsItem', () => {
  let estimate: Estimate;
  let wbsItem: WbsItem;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      //imports: [TranslocoTestingModule],
      //providers: [TranslocoHelper.getServiceStub()]
    }).compileComponents();
  }));

  beforeEach(() => {
    estimate = new Estimate('@test', 'test estimate'); //TranslocoHelper.setup();
    EstimateDataSource.buildMockEstimate(estimate, 10);
  });

  it('defaults', () => {
    expect(WbsItem.defaultRecord()).toBeTruthy();
    expect(WbsItem.defaultRecord()).toBeTruthy();
    WbsItem.resetDefaults();
    expect(WbsItem.defaultObject()).toBeTruthy();
    WbsItem.resetDefaults();
    expect(new WbsItem('','').defaultObjectKeys().length).toBeTruthy();
  });

  it('parent check', () => {
    //let trans:TranslocoService;
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);
    let parentcount = 0;
    const wbsItems = estimate.wbsItems.getAll();
    wbsItems.forEach(wi => {
      const parent = wi.parentWbsItem;
      if (parent) ++parentcount;
    });
    //expect(parentcount).toBeGreaterThan(0);
    expect(wbsItems.length).toBeGreaterThan(0);
  });

  it('isUnassignedField', () => {
    //let trans:TranslocoService;
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    const wbsItems = estimate.wbsItems.getAll();
    wbsItem = wbsItems[0] as WbsItem;
    const wbsItemUnassigned = WbsItem.createUnassignedWbsItem('', '', wbsItem.wbsType) as WbsItem;

    wbsItem.parentWbsItem = wbsItemUnassigned;
    let result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'));
    expect(result).toBeTruthy();

    wbsItem.parentWbsItem = undefined; //wbsItems[1] as WbsItem;
    result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'));
    expect(result).toBeTruthy();

    wbsItem.parentWbsItem = new WbsItem('', '', '', wbsItem.wbsType);

    wbsItem.parentWbsItem = new WbsItem('', '', '', 'object');
    const orderFieldName = wbsItem.orderFieldName;
    const title = wbsItem.title;
    const typeDisplayName = wbsItem.typeDisplayName;
    result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'));
    expect(result).toBeFalsy();
  });

  it('createUnassignedWbsItem', () => {
    //let trans:TranslocoService;
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    const wbsItems = estimate.wbsItems.getAll();
    wbsItem = wbsItems[0] as WbsItem;
    const wbsItemUnassigned = WbsItem.createUnassignedWbsItem('', '', wbsItem.wbsType) as WbsItem;
    expect(wbsItemUnassigned).toBeTruthy();

    // wbsItemUnassigned = WbsItem.createUnassignedWbsItem("", "", undefined) as WbsItem;
    // expect(wbsItemUnassigned).toBeFalsy();
  });

  it('codeAndName', () => {
    const wbsItem = new WbsItem('', '');
    expect(wbsItem.codeAndName).toBe('\t');

    wbsItem.code = '1';
    expect(wbsItem.codeAndName).toBe('1\t');

    wbsItem.code = '';
    wbsItem.name = '2';
    expect(wbsItem.codeAndName).toBe('\t2');

    wbsItem.codeAndName = 'new\tcode';
    wbsItem.code = 'code';
    wbsItem.name = 'name';
    expect(wbsItem.codeAndName).toBe('code\tname');

    wbsItem.codeAndName = undefined;
    wbsItem.codeAndName = null;
    wbsItem.codeAndName = 'a';
    wbsItem.codeAndName = 'a\tb\tc';
  });

  it('one liners', () => {
    const wbsItem = new WbsItem('', '');

    expect(wbsItem.codeAndName).toBe('\t');

    wbsItem.code = '1';

    expect(wbsItem.codeAndName).toBe('1\t');

    wbsItem.code = '';
    wbsItem.name = '2';

    expect(wbsItem.codeAndName).toBe('\t2');
  });

  it('recalcOnFieldChange', () => {
    const recs = estimate.wbsItems.getAll();
    const wbsItem = recs[0] as WbsItem;

    wbsItem.quantity = 3;
    wbsItem.unitCost = 4;
    wbsItem.total = 0;
    wbsItem.recalcOnFieldChange(WbsItem.nameof('quantity'), undefined, undefined);
    expect(wbsItem.total).toBe(12);

    wbsItem.quantity = 3;
    wbsItem.unitCost = 4;
    wbsItem.total = 0;
    wbsItem.recalcOnFieldChange(WbsItem.nameof('unitCost'), undefined, undefined);
    expect(wbsItem.total).toBe(12);

    wbsItem.quantity = 3;
    wbsItem.unitCost = 0;
    wbsItem.total = 24;
    wbsItem.recalcOnFieldChange(WbsItem.nameof('total'), undefined, undefined);
    expect(wbsItem.unitCost).toBe(8);

    wbsItem.quantity = 0;
    wbsItem.unitCost = 0;
    wbsItem.total = 12;
    wbsItem.recalcOnFieldChange(WbsItem.nameof('total'), undefined, undefined);
    expect(wbsItem.quantity).toBe(1);
    expect(wbsItem.unitCost).toBe(12);
  });

  it('fieldChangeAllowed', () => {
    const recs = estimate.wbsItems.getAll();
    const item = recs[0] as WbsItem;

    // Just use all methods to inc. branches
    // TODO: Better way
    expect(item.fieldChangeAllowed(WbsItem.nameof('quantity'), ChangeMethod.CellEdit)).toBeTruthy();
    expect(item.fieldChangeAllowed(WbsItem.nameof('unitCost'), ChangeMethod.CellEdit)).toBeTruthy();
    expect(item.fieldChangeAllowed(WbsItem.nameof('total'), ChangeMethod.CellEdit)).toBeTruthy();
    expect(item.fieldChangeAllowed(WbsItem.nameof('name'), ChangeMethod.CellEdit)).toBeFalsy();
    expect(item.fieldChangeAllowed(WbsItem.nameof('code'), ChangeMethod.CellEdit)).toBeFalsy();
  });

  it('fieldChangeRequiresRecalc', () => {
    const recs = estimate.wbsItems.getAll();
    const item = recs[0] as WbsItem;
    const totalingFields = item.totalingFields;
    let isUnassignedField = item.isUnassignedField(WbsItem.nameof('parentWbsItem') + '.wbs');
    expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('quantity'))).toBeTruthy();

    isUnassignedField = item.isUnassignedField('code.wbs');
    isUnassignedField = item.isUnassignedField(WbsItem.nameof('parentWbsItem') + '.' + WbsItem.nameof('parentWbsItem'));
    expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('name'))).toBeFalsy();
  });

  it('copy FieldValue', () => {
    const recs = estimate.wbsItems.getAll();
    const item = recs[0] as WbsItem;

    const parentWbsItem = item.parentWbsItem;
    item.addToWbsItemCostTypeTotals('', 1);
    const wbsItemGroupRow = new WbsItemGroupRow(new Estimate('@test', 'test estimate'), '1', '1');
    const wbsItemCostTypeTotal = new WbsItemCostTypeTotal(1, 5);

    const estimateEntity = new EstimatingEntity(new Estimate('@test', 'test estimate'), '1', '1');
    expect(item.copyFieldValue(estimateEntity, 'name')).toBeUndefined();
    expect(item.copyFieldValue(estimateEntity, 'wbs.name')).toBeUndefined();
    expect(item.copyFieldValue(estimateEntity, WbsItem.nameof('parentWbsItem') + '.name')).toBeUndefined();
  });
});
