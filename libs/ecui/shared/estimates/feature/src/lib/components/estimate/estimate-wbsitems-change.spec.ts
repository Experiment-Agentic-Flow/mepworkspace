import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { EstimateWbsItemsChange } from './estimate-wbsitems-change';
import { EstimateDataSource } from '../../data/estimate-data-source';
import { Estimate } from '../../data/estimate';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateDataAccess } from '../../services/estimate-data-access';
import { EstimateChangeNotifier } from '../../services/estimate-change-notifier.service';

import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';
import { WbsHierarchy, WbsItem, WbsType } from '../../data/wbs-hierarchy-type-item';
import { EstimateItem } from '../../data/estimate-item';
import {
  WbsType as SystemWbsType,
  WbsItem as SystemWbsItem,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { of } from 'rxjs';

describe('EstimateWbsItemsChange', () => {
  const esSvc = <any>{
    update: (value: MEPEstimateDto) => of(value),
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([]),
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
    },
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
      return of(undefined);
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined);
    },
  };
  const ecNotifier = new EstimateChangeNotifier();

  let subject: EstimateWbsItemsChange;
  let estimate = new Estimate('@test', 'test estimate');
  let estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
  let translation = {
    translate: (key) => {
      return key;
    },
  } as TranslocoService;
  let changeHelper = new EstimateChangeHelper(translation);

  beforeEach(() => {
    EstimateDataSource.buildMockEstimate(estimate, 10);

    subject = new EstimateWbsItemsChange(estimateDataAccess, changeHelper);
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('deleteWbsItemFromEstimate', () => {
    it('should return true and not modify wbsItems when called with undefined estimate or non-existent id', () => {
      const localEstimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(localEstimate, '123', 'hier', 'hier', [
        new WbsType(localEstimate, '345', 'abc', 'abc'),
        new WbsType(localEstimate, '456', 'def', 'def'),
      ]);
      localEstimate.wbsHierarchies.add(wbsHierarchy);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(localEstimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      localEstimate.wbsItems.add(wbsItem);

      const estimateItem = new EstimateItem(localEstimate, '890');
      localEstimate.estimateItems.add(estimateItem);
      estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);

      subject.estimateDataAccess = undefined;

      const resultUndefined = subject.deleteWbsItemFromEstimate(undefined, '123');
      expect(resultUndefined).toBe(true);
      expect(localEstimate.wbsItems.length).toBe(1);

      const resultNotFound = subject.deleteWbsItemFromEstimate(localEstimate, '12345678');
      expect(resultNotFound).toBe(true);
      expect(localEstimate.wbsItems.length).toBe(1);
    });

    it('should remove wbsItem from estimate, wbsType, and update assigned estimateItems when valid id is provided', () => {
      const localEstimate = new Estimate('@test2', 'test estimate 2');
      const wbsHierarchy = new WbsHierarchy(localEstimate, '123', 'hier', 'hier', [
        new WbsType(localEstimate, '345', 'abc', 'abc'),
        new WbsType(localEstimate, '456', 'def', 'def'),
      ]);
      localEstimate.wbsHierarchies.add(wbsHierarchy);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(localEstimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      localEstimate.wbsItems.add(wbsItem);
      expect(localEstimate.wbsItems.length).toBe(1);
      expect(wbsHierarchy.wbsTypes.last().wbsItems.length).toBe(1);

      const estimateItem = new EstimateItem(localEstimate, '890');
      localEstimate.estimateItems.add(estimateItem);
      estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);
      expect(estimateItem.wbsItemsByCode[wbsItem.wbsType.code]).toBe(wbsItem);

      jest.spyOn(estimateDataAccess, 'batchUpdateBegin');
      jest.spyOn(estimateDataAccess, 'batchUpdateEnd');
      jest.spyOn(estimateDataAccess, 'updateItem');
      subject.estimateDataAccess = estimateDataAccess;

      const result = subject.deleteWbsItemFromEstimate(localEstimate, '567');

      expect(result).toBe(true);
      expect(localEstimate.wbsItems.length).toBe(0);
      expect(wbsHierarchy.wbsTypes.last().wbsItems.length).toBe(0);
      expect(estimateDataAccess.batchUpdateBegin).toHaveBeenCalledTimes(1);
      expect(estimateDataAccess.batchUpdateEnd).toHaveBeenCalledTimes(1);
      expect(estimateDataAccess.updateItem).toHaveBeenCalledTimes(1);
    });

    it('should deleteWbsItemFromEstimate not lowest laevl', () => {
      // COVERAGE_ONLY
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(estimate, '123', 'hier', 'hier', [
        new WbsType(estimate, '345', 'abc', 'abc'),
        new WbsType(estimate, '456', 'def', 'def'),
      ]);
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
    it('should update wbsItem code and name when found in estimate by id', () => {
      const localEstimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(localEstimate, '123', 'hier', 'hier', [
        new WbsType(localEstimate, '345', 'abc', 'abc'),
        new WbsType(localEstimate, '456', 'def', 'def'),
      ]);
      localEstimate.wbsHierarchies.add(wbsHierarchy);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(localEstimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      localEstimate.wbsItems.add(wbsItem);

      const wbsType = new SystemWbsType();
      wbsType.id = '456';
      wbsType.code = 'def';
      wbsType.name = 'def';
      const wbs = new SystemWbsItem();
      wbs.id = '567';
      wbs.code = 'hello';
      wbs.name = 'Hello';
      wbs.wbsType = wbsType;

      subject.updateWbsItemInEstimate(localEstimate, wbs);
      expect(wbsItem.code).toBe('hello');
      expect(wbsItem.name).toBe('Hello');
    });

    it('should not modify wbsItem when estimate is undefined', () => {
      const localEstimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(localEstimate, '123', 'hier', 'hier', [
        new WbsType(localEstimate, '345', 'abc', 'abc'),
        new WbsType(localEstimate, '456', 'def', 'def'),
      ]);
      localEstimate.wbsHierarchies.add(wbsHierarchy);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);

      const wbsItem = new WbsItem(localEstimate, '567', 'wbsitem', 'wbsitem', wbsHierarchy.wbsTypes.last());
      localEstimate.wbsItems.add(wbsItem);

      const wbsType = new SystemWbsType();
      wbsType.id = '456';
      wbsType.code = 'def';
      wbsType.name = 'def';
      const wbs = new SystemWbsItem();
      wbs.id = '567';
      wbs.code = 'hello';
      wbs.name = 'Hello';
      wbs.wbsType = wbsType;

      subject.updateWbsItemInEstimate(undefined, wbs);
      expect(wbsItem.code).toBe('wbsitem');
      expect(wbsItem.name).toBe('wbsitem');
    });
  });

  describe('addWbsItemToEstimate', () => {
    it('should add wbsItem with correct properties to estimate when valid item with matching wbsType is provided', () => {
      const localEstimate = new Estimate('@test1', 'test estimate 1');
      const wbsHierarchy = new WbsHierarchy(localEstimate, '123', 'hier', 'hier', [
        new WbsType(localEstimate, '345', 'abc', 'abc'),
        new WbsType(localEstimate, '456', 'def', 'def'),
      ]);
      localEstimate.wbsHierarchies.add(wbsHierarchy);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[0]);
      localEstimate.wbsTypes.add(wbsHierarchy.wbsTypes[1]);
      expect(localEstimate.wbsItems.length).toBe(0);

      const wbs = new SystemWbsItem();

      subject.addWbsItemToEstimate(undefined, wbs);
      expect(localEstimate.wbsItems.length).toBe(0);

      subject.addWbsItemToEstimate(localEstimate, wbs);
      expect(localEstimate.wbsItems.length).toBe(0);

      wbs.id = 'newitem1';
      wbs.code = 'hello';
      wbs.name = 'Hello';
      wbs.wbsType = new SystemWbsType();
      wbs.wbsType.id = '456';
      wbs.wbsType.code = 'wbstype';
      wbs.wbsType.name = 'wbstype';

      subject.addWbsItemToEstimate(localEstimate, wbs);

      expect(localEstimate.wbsItems.length).toBe(1);
      const addedItem = localEstimate.wbsItems.getById('newitem1');
      expect(addedItem).toBeDefined();
      expect(addedItem.code).toBe('hello');
      expect(addedItem.name).toBe('Hello');
      expect(addedItem.wbsType).toBe(wbsHierarchy.wbsTypes[1]);
    });
  });
});
