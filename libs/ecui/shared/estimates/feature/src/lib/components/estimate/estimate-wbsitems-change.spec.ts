import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { EstimateWbsItemsChange } from './estimate-wbsitems-change';
import { EstimateDataSource } from '../../data/EstimateDataSource';
import { Estimate } from '../../data/Estimate';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateChangeNotifier, EstimateDataAccess } from '../../services/EstimateDataAccess';

import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';
import { WbsHierarchy, WbsItem, WbsType } from '../../data/wbs-hierarchy-type-item';
import { EstimateItem } from '../../data/EstimateItem';
import { WbsType as SystemWbsType, WbsItem as SystemWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { of } from 'rxjs';

describe('EstimateWbsItemsChange', () => {
  const esSvc = <any> {
    update: (value: MEPEstimateDto) => of(value)
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([])
  };
  const totalSvc = <any>{
    updateEstimateTotalsById(item: any) {
      return of(true);
    },
    createEstimateTotals(item: any) {
      return of(item);
    },
    deleteEstimateTotalsById(id: string) {
      return of(true);
    },
    batchUpdateTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchAddTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchDeleteTotalsPageItemsByIds(ids: string[]) {
      return of(ids?.length ?? 0);
    }
  };
  const wbsLoadSave = <any>{
    updateWbsEstimateIntersects(item: any) {
      return of(true);
    },
    addOrUpdateWbsEstimateIntersects(item: any) {
      return of(item);
    },
    deleteWbsEstimateIntersects(id: string) {
      return of(true);
    },
    get wbsItemIntersectsUpdated$() {
      return of(undefined)
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined)
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined)
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined)
    }
  };
  const ecNotifier = new EstimateChangeNotifier();

  let subject: EstimateWbsItemsChange;
  let estimate = new Estimate('@test', 'test estimate');
  let estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
  let translation = { translate: (key) => {
    return key;
  } } as TranslocoService;
  let changeHelper = new EstimateChangeHelper(translation);

  beforeEach(() => {
    EstimateDataSource.buildMockEstimate(estimate, 10);

    subject = new EstimateWbsItemsChange(estimateDataAccess, changeHelper)
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('deleteWbsItemFromEstimate', () => {
    it('should deleteWbsItemFromEstimate', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, '123', 'hier', 'hier', [new WbsType(estimate, '345', 'abc', 'abc'), new WbsType(estimate, '456', 'def', 'def')]);
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(estimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      estimate.wbsItems.add(wbsItem);
      expect(estimate.wbsItems.length).toBe(1);

      const estimateItem = new EstimateItem(estimate, '890');
      estimate.estimateItems.add(estimateItem);
      estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);

      subject.estimateDataAccess = undefined;

      // invalid data
      subject.deleteWbsItemFromEstimate(undefined, '123');
      expect(estimate.wbsItems.length).toBe(1);
      subject.deleteWbsItemFromEstimate(estimate, '12345678');
      expect(estimate.wbsItems.length).toBe(1);
    });

    it('should deleteWbsItemFromEstimate not lowest laevl', () => { // COVERAGE_ONLY
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, '123', 'hier', 'hier', [new WbsType(estimate, '345', 'abc', 'abc'), new WbsType(estimate, '456', 'def', 'def')]);
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(estimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      estimate.wbsItems.add(wbsItem);
      expect(estimate.wbsItems.length).toBe(1);

      const wbsItemparent = new WbsItem(estimate, 'parent_id', 'wbsitem2', 'wbsitem2', wbsHierarchy.wbsTypes[0]);
      estimate.wbsItems.add(wbsItemparent);

      wbsItem.parentWbsItem = wbsItemparent;

      expect(estimate.wbsItems.length).toBe(2);

      const estimateItem = new EstimateItem(estimate, '890');
      estimate.estimateItems.add(estimateItem);
      estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);
    });
  });

  describe('updateWbsItemInEstimate', () => {
    it('should updateWbsItemInEstimate', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, '123', 'hier', 'hier', [new WbsType(estimate, '345', 'abc', 'abc'), new WbsType(estimate, '456', 'def', 'def')]);
      estimate.wbsHierarchies.add(wbsHierarchy);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      estimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(estimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      estimate.wbsItems.add(wbsItem);

      const wbsType = new SystemWbsType();
      wbsType.id = '456';
      wbsType.code = 'def';
      wbsType.name = 'def';
      const wbs = new SystemWbsItem()
      wbs.id = '567';
      wbs.code = 'hello';
      wbs.name = 'Hello';
      wbs.wbsType = wbsType;

      // invalid data
      subject.updateWbsItemInEstimate(undefined, wbs);
      expect(wbsItem.name).toBe('wbsitem');

      subject.updateWbsItemInEstimate(estimate, wbs);
      expect(wbsItem.name).toBe('Hello');

    });
  });

  describe('addWbsItemToEstimate', () => {
    it('should addWbsItemToEstimate', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, '123', 'hier', 'hier', [new WbsType(estimate, '345', 'abc', 'abc'), new WbsType(estimate, '456', 'def', 'def')]);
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

      wbs.code = 'hello'
      wbs.name = 'Hello'
      wbs.wbsType = new SystemWbsType();
      wbs.wbsType.id = '456';
      wbs.wbsType.code = 'wbstype';
      wbs.wbsType.name = 'wbstype';

      subject.addWbsItemToEstimate(estimate, wbs);
      expect(estimate.wbsItems.length).toBe(1);
    });
  });
});
