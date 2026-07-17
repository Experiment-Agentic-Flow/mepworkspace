import { of, throwError } from 'rxjs';
import { EstimateDataAccess } from './estimate-data-access';
import { EstimateChangeNotifier } from './estimate-change-notifier.service';
import { TypeId } from '../data/TypeId';
import { EstimateItem } from '../data/estimate-item';
import { Estimate } from '../data/estimate';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TotalsPageItem } from '../data/totalspageitem';
import { ViewConditionInfo } from '@hcworkspace/ecui/ui-common';
import { TotalsPageRowItem } from '../data/totals-page-row-item';
import {
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, DataType, ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { WbsItem } from '../data/wbs-hierarchy-type-item';
import { HttpErrorResponse } from '@angular/common/http';
import { CostType } from '../data/cost-type';

describe('EstimateDataAccess', () => {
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
  const mepEst = new MEPEstimateDto();
  const estimate = new Estimate('eid');

  beforeEach(() => {
    jest.clearAllMocks();
    mepEst.estimatorName = 'John Smith';
    mepEst.createdDate = mepEst.modifiedDate = new Date();
    estimate.setMepEstimateDto(mepEst);
  });

  describe('updateEstimate', () => {
    it('should call update service once and not emit error event when updateEstimate is called', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const spy = jest.spyOn(esSvc, 'update').mockReturnValue(of());
      const spyError = jest.spyOn(subject.ecNotifier.estimateWriteFailed$, 'next');

      subject.updateEstimate();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(estimate.mepEstimate.mepEstimateDto);
      expect(spyError).not.toHaveBeenCalled();
    });

    it('should emit estimateWriteFailed event when updateEstimate service throws an error', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const spy = jest.spyOn(esSvc, 'update').mockReturnValue(throwError(() => new Error('error') as any));
      const spyNext = jest.spyOn(subject.ecNotifier.estimateWriteFailed$, 'next');

      subject.updateEstimate();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spyNext).toHaveBeenCalledTimes(1);
      const callArg = spyNext.mock.calls[spyNext.mock.calls.length - 1][0];
      expect(callArg.estimateId).toBe(estimate.id);
    });
  });

  describe('updateEstimateModifiedDate', () => {
    it('should call copyMepEstimateDates with service result when updateEstimateModifiedDate succeeds', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      jest.spyOn(esSvc, 'update').mockReturnValue(of(subject.estimate.mepEstimate.mepEstimateDto));

      const spy = jest.spyOn(subject.estimate, 'copyMepEstimateDates');
      subject.updateEstimateModifiedDate();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(subject.estimate.mepEstimate.mepEstimateDto);
    });

    it('should emit estimateWriteFailed event when updateEstimateModifiedDate service throws an error', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      jest.spyOn(esSvc, 'update').mockReturnValue(throwError(() => new Error('error') as any));

      const spyNext = jest.spyOn(subject.ecNotifier.estimateWriteFailed$, 'next');
      subject.updateEstimateModifiedDate();
      expect(spyNext).toHaveBeenCalledTimes(1);
      const callArg = spyNext.mock.calls[spyNext.mock.calls.length - 1][0];
      expect(callArg.estimateId).toBe(estimate.id);
    });
  });

  describe('writeToHistory', () => {
    it('should call addEstimateItems with serialized trackable changes and invoke completed callback when writeToHistory succeeds', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const estimateItem = new EstimateItem(subject.estimate, 'estitem1');
      const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);

      let testValue = 0;
      const completed = (error?: HttpErrorResponse) => {
        testValue = 1;
      };

      const spyAdd = jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(of([]));

      subject.writeToHistory([trackableChangeAdd], completed);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      const payloads = spyAdd.mock.calls[spyAdd.mock.calls.length - 1][0] as string[];
      expect(payloads.length).toBe(1);
      expect(payloads[0]).toContain('estitem1');
      expect(testValue).toBe(1);
    });

    it('should emit historyWriteFailed event and call completed with error when writeToHistory fails', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const estimateItem = new EstimateItem(subject.estimate, 'estitem1');
      const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);

      let testValue = '';
      const completed = (error?: HttpErrorResponse) => {
        testValue = error.toString();
      };

      const spyAdd = jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(throwError(() => new Error('error') as any));
      const spyNext = jest.spyOn(subject.ecNotifier.historyWriteFailed$, 'next');

      subject.writeToHistory([trackableChangeAdd], completed);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyNext).toHaveBeenCalledTimes(1);
      const callArg = spyNext.mock.calls[spyNext.mock.calls.length - 1][0];
      expect(callArg.estimateId).toBe(subject.estimateId);
      expect(callArg.trackableChanges.length).toBe(1);
      expect(testValue).toBe('Error: error');
    });
  });

  describe('applyEstimateItemChanges', () => {
    it('should notify added/updated/deleted observers and call doneSuccess when applyEstimateItemChanges succeeds', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const estimateItem = new EstimateItem(subject.estimate, 'estitem1');
      const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
      const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
      const trackableChangeUpdate = new TrackableChangeUpdate(
        estimateItem.id,
        estimateItem.id,
        estimateItem.typeId,
        'id:'
      );

      let testValue = 0;
      const doneSuccess = (error?: HttpErrorResponse) => {
        testValue = 1;
      };

      jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(of([]));
      const spyAdd = jest.spyOn(subject.ecNotifier.itemsAdded$, 'next');
      const spyDel = jest.spyOn(subject.ecNotifier.itemsDeleted$, 'next');
      const spyUpd = jest.spyOn(subject.ecNotifier.itemsUpdated$, 'next');

      subject.applyEstimateItemChanges([trackableChangeAdd], new Date(), doneSuccess);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyDel).toHaveBeenCalledTimes(0);
      expect(spyUpd).toHaveBeenCalledTimes(0);

      subject.applyEstimateItemChanges([trackableChangeDelete], new Date(), doneSuccess);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyDel).toHaveBeenCalledTimes(1);
      expect(spyUpd).toHaveBeenCalledTimes(0);

      subject.applyEstimateItemChanges([trackableChangeUpdate], new Date(), doneSuccess);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyDel).toHaveBeenCalledTimes(1);
      expect(spyUpd).toHaveBeenCalledTimes(1);

      subject.applyEstimateItemChanges(
        [trackableChangeAdd, trackableChangeDelete, trackableChangeUpdate],
        new Date(),
        doneSuccess
      );
      expect(spyAdd).toHaveBeenCalledTimes(2);
      expect(spyDel).toHaveBeenCalledTimes(2);
      expect(spyUpd).toHaveBeenCalledTimes(2);
      expect(testValue).toBe(1);
    });

    it('should notify failure observers and call doneFailed when applyEstimateItemChanges service throws an error', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const estimateItem = new EstimateItem(subject.estimate, 'estitem1');
      const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
      const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
      const trackableChangeUpdate = new TrackableChangeUpdate(
        estimateItem.id,
        estimateItem.id,
        estimateItem.typeId,
        'id:'
      );

      let successValue = 0;
      let failedValue = 0;
      const doneSuccess = () => {
        successValue = 1;
      };
      const doneFailed = (error?: HttpErrorResponse) => {
        failedValue = 2;
      };

      jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(throwError(() => new Error('error') as any));
      const spyAdd = jest.spyOn(subject.ecNotifier.itemsAddFailed$, 'next');
      const spyDel = jest.spyOn(subject.ecNotifier.itemsDeleteFailed$, 'next');
      const spyUpd = jest.spyOn(subject.ecNotifier.itemsUpdateFailed$, 'next');

      subject.applyEstimateItemChanges([trackableChangeAdd], new Date(), doneSuccess);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyDel).toHaveBeenCalledTimes(0);
      expect(spyUpd).toHaveBeenCalledTimes(0);

      subject.applyEstimateItemChanges([trackableChangeDelete], new Date(), doneSuccess);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyDel).toHaveBeenCalledTimes(1);
      expect(spyUpd).toHaveBeenCalledTimes(0);

      subject.applyEstimateItemChanges([trackableChangeUpdate], new Date(), doneSuccess);
      expect(spyAdd).toHaveBeenCalledTimes(1);
      expect(spyDel).toHaveBeenCalledTimes(1);
      expect(spyUpd).toHaveBeenCalledTimes(1);

      subject.applyEstimateItemChanges(
        [trackableChangeAdd, trackableChangeDelete, trackableChangeUpdate],
        new Date(),
        doneSuccess,
        doneFailed
      );
      expect(spyAdd).toHaveBeenCalledTimes(2);
      expect(spyDel).toHaveBeenCalledTimes(2);
      expect(spyUpd).toHaveBeenCalledTimes(2);

      expect(successValue).toBe(0);
      expect(failedValue).toBe(2);
    });
  });

  describe('updateItem', () => {
    it('should call update service and notify itemsUpdated when updateItem is called for EstimateInfo', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate(
        'estinfo',
        'estinfo',
        Estimate.typeId,
        'estimateInfo.sections.jobEstimate.jobCode',
        '',
        'newJobCode'
      );
      let estimateInfo = estimate.estimateInfo;

      const spyUpdateEst = jest.spyOn(esSvc, 'update').mockReturnValue(of(estimate.mepEstimate.mepEstimateDto));
      const spyHistory = jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(of([]));
      const spyUpd = jest.spyOn(subject.ecNotifier.itemsUpdated$, 'next');

      subject.updateItem(
        TypeId.Estimate,
        estimateInfo,
        'estimateInfo.sections.jobEstimate.jobCode',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      expect(spyUpdateEst).toHaveBeenCalledTimes(1);
      expect(spyHistory).toHaveBeenCalledTimes(1);
      expect(spyUpd).toHaveBeenCalledTimes(1);
      const itemsUpdatedCallArg = spyUpd.mock.calls[spyUpd.mock.calls.length - 1][0];
      expect(itemsUpdatedCallArg.estimateId).toBe(estimate.id);
      expect(itemsUpdatedCallArg.trackableChanges.length).toBe(1);
    });

    it('should notify itemsUpdateFailed when update service throws an error for EstimateInfo updateItem', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate(
        'estinfo',
        'estinfo',
        Estimate.typeId,
        'estimateInfo.sections.jobEstimate.jobCode',
        '',
        'newJobCode'
      );
      let estimateInfo = estimate.estimateInfo;

      const spyUpdateEst = jest.spyOn(esSvc, 'update').mockReturnValue(throwError(() => new Error('error') as any));
      const spyError = jest.spyOn(subject.ecNotifier.itemsUpdateFailed$, 'next');

      subject.updateItem(
        TypeId.Estimate,
        estimateInfo,
        'estimateInfo.sections.jobEstimate.jobCode',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      expect(spyUpdateEst).toHaveBeenCalledTimes(1);
      expect(spyError).toHaveBeenCalledTimes(1);
      const callArg = spyError.mock.calls[spyError.mock.calls.length - 1][0];
      expect(callArg.estimateId).toBe(estimate.id);
      expect(callArg.trackableChanges.length).toBe(1);
    });

    it('should assign changeMethod from parameter when trackableChange has Unknown changeMethod', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('id1', 'id1', EstimateItem.typeId, 'description');
      const estimateItem = new EstimateItem('estimate', 'id1');
      subject.updateItem(
        EstimateItem.typeId,
        estimateItem,
        'description',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      expect(trackableChangeUpdate.changeMethod).toBe(ChangeMethod.RowUpdate);

      trackableChangeUpdate.changeMethod = ChangeMethod.AnnotationUpdate;
      subject.updateItem(
        EstimateItem.typeId,
        estimateItem,
        'description',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      expect(trackableChangeUpdate.changeMethod).toBe(ChangeMethod.AnnotationUpdate);
    });

    it('should update EstimateItem when there are pending updates', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('id1', 'id1', EstimateItem.typeId, 'description');
      const estimateItem = new EstimateItem('estimate', 'id1');
      estimateItem.lastModifiedOn = undefined;
      estimateItem.lastModifiedBy = undefined;
      estimateItem.lastModifiedById = undefined;
      subject.batchUpdateBegin();
      subject.updateItem(
        EstimateItem.typeId,
        estimateItem,
        'description',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      expect(estimateItem.lastModifiedOn).toBeDefined();
      expect(estimateItem.lastModifiedBy).toBeDefined();
      expect(estimateItem.lastModifiedById).toBeDefined();
    });

    it('should update TotalsPageItem when there are pending updates', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('subtotal3', 'subtotal3', TotalsPageItem.typeId, 'name');
      const totalsPageItem = new TotalsPageItem('estimate', 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
      totalsPageItem.lastModifiedOn = undefined;
      totalsPageItem.lastModifiedBy = undefined;
      totalsPageItem.lastModifiedById = undefined;
      subject.batchUpdateBegin();
      subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);
      expect(totalsPageItem.lastModifiedOn).toBeDefined();
      expect(totalsPageItem.lastModifiedBy).toBeDefined();
      expect(totalsPageItem.lastModifiedById).toBeDefined();
    });

    it('should update TotalsPageItem', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('subtotal3', 'subtotal3', TotalsPageItem.typeId, 'name');

      expect(subject).toBeDefined();

      const totalsPageItem = new TotalsPageItem('estimate', 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
      subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);

      jest.spyOn(totalSvc, 'updateEstimateTotalsById').mockReturnValue(throwError('error') as any);
      subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);

      subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);

      const totalsPageRowItem = new TotalsPageRowItem(new Estimate('1'), 'id', 'addon');
      totalsPageRowItem.totalsPageItem = new TotalsPageItem(
        totalsPageRowItem.estimate,
        totalsPageRowItem.id,
        'Total',
        1,
        0,
        0,
        []
      );

      trackableChangeUpdate = new TrackableChangeUpdate('id', 'id', TotalsPageItem.typeId, 'name');

      //jest.spyOn(totalsPageRowItem.estimate.totalsPageItems.getAll(),"find").mockReturnValue(totalsPageItem);
      subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      subject.updateItem(
        TypeId.TotalsPageRowItem,
        totalsPageRowItem,
        'name',
        trackableChangeUpdate,
        ChangeMethod.CellEdit
      );

      // else path
      subject.updateItem(TypeId.CostCenter, totalsPageItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);
    });

    it('should update WbsItemIntersects', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('wbsId', 'wbsId', WbsItem.typeId, 'name');

      expect(subject).toBeDefined();

      const wbsItem = new WbsItem(estimate, 'wbsId', 'wbsCode', 'wbsName');
      subject.updateItem(TypeId.WbsItem, wbsItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);

      jest.spyOn(wbsLoadSave, 'addOrUpdateWbsEstimateIntersects').mockReturnValue(throwError('error') as any);
      subject.updateItem(TypeId.WbsItem, wbsItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);

      subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      subject.updateItem(TypeId.WbsItem, wbsItem, 'name', trackableChangeUpdate, ChangeMethod.RowUpdate);

      trackableChangeUpdate = new TrackableChangeUpdate('wbsId', 'wbsId', WbsItem.typeId, 'name');
    });
  });

  describe('addItem', () => {
    it('should call createEstimateTotals and notify itemsAdded when addItem succeeds for TotalsPageItem', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      expect(subject).toBeDefined();
      expect(subject.estimateTotalsService).toBeDefined();

      const totalsPageItem = new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
      const spyCreate = jest.spyOn(totalSvc, 'createEstimateTotals');
      const spyAdded = jest.spyOn(subject.ecNotifier.itemsAdded$, 'next');

      subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);
      expect(spyCreate).toHaveBeenCalledTimes(1);
      expect(spyAdded).toHaveBeenCalledTimes(1);
      const callArg = spyAdded.mock.calls[spyAdded.mock.calls.length - 1][0];
      expect(callArg.estimateId).toBe(estimate.id);

      spyCreate.mockReturnValue(throwError('error') as any);
      subject.addItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowPaste);
      expect(subject.isBusyAdding()).toBeFalsy();
    });

    it('should add WbsItemIntersects', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      expect(subject).toBeDefined();
      expect(subject.wbsLoadSave).toBeDefined();

      const wbsItem = new WbsItem(estimate, 'wbsId', 'wbsCode', 'wbsName');
      subject.addItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowPaste);

      jest.spyOn(wbsLoadSave, 'addOrUpdateWbsEstimateIntersects').mockReturnValue(throwError('error') as any);
      subject.addItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowPaste);
    });
  });

  describe('deleteItem', () => {
    it('should delete TotalsPageItem', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      expect(subject).toBeDefined();

      const totalsPageItem = new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']);
      subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);

      jest.spyOn(totalSvc, 'deleteEstimateTotalsById').mockReturnValue(throwError('error') as any);
      subject.deleteItem(TypeId.TotalsPageItem, totalsPageItem, ChangeMethod.RowDelete);
    });

    it('should delete WbsItemIntersects', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      expect(subject).toBeDefined();

      const wbsItem = new WbsItem(estimate, 'wbsId', 'wbsCode', 'wbsName');
      subject.deleteItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowDelete);

      jest.spyOn(wbsLoadSave, 'deleteWbsEstimateIntersects').mockReturnValue(throwError('error') as any);
      subject.deleteItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowDelete);
    });
  });

  describe('batchDeleteEnd', () => {
    it('should batch delete', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      expect(subject).toBeDefined();

      // Test handing empty batch
      subject.batchDeleteBegin();
      subject.batchDeleteEnd(() => {});

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {});

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.WbsItem, new WbsItem(estimate, 'item'), ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {});

      subject.batchDeleteBegin();
      subject.deleteItem(
        TypeId.TotalsPageItem,
        new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']),
        ChangeMethod.RowDelete
      );
      subject.batchDeleteEnd(() => {});
    });

    it('should batch delete - service errors', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      expect(subject).toBeDefined();

      // esSvc error
      jest.spyOn(esSvc, 'update').mockReturnValue(throwError('error') as any);
      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
      subject.batchDeleteEnd();

      // eiSvc error
      // jest.spyOn(eiSvc, 'batchdelete').mockReturnValue(throwError('error') as any);
      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
      subject.batchDeleteEnd();

      jest.spyOn(totalSvc, 'deleteEstimateTotalsById').mockReturnValue(throwError('error') as any);
      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);
      subject.batchDeleteEnd();

      jest.spyOn(eiSvc, 'delete').mockReturnValue(throwError('error') as any);
      subject.deleteItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowDelete);

      // else path
      subject.batchDeleteBegin();
      subject.batchDeleteBegin();
      subject.batchDeleteEnd();
    });
  });

  describe('batchAddEnd', () => {
    it('should batch add', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, undefined, undefined, undefined);
      expect(subject).toBeDefined();

      // Test handing empty batch
      subject.batchAddBegin();
      subject.batchAddEnd(() => {});

      subject.batchAddBegin();
      subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
      subject.batchAddEnd(() => {});
    });

    it('should serialize TrackableChangeAddRecords and call addEstimateItems when batchAddEnd processes EstimateItems', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let estimateItem = new EstimateItem(estimate, 'item1');
      let estimateItem2 = new EstimateItem(estimate, 'item2');

      // Clear any existing items to ensure clean state
      const existingItems = subject.estimate.estimateItems.getAll();
      existingItems.forEach((item) => {
        subject.estimate.estimateItems.removeById(item.id);
      });

      const addEstimateItemsSpy = jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(of([]));
      const trackableChangeAddRecordSpy = jest.spyOn<any, any>(subject, 'trackableChangeAddRecord');

      subject.batchAddBegin();
      subject.addItem(TypeId.EstimateItem, estimateItem, ChangeMethod.RowAdd);
      subject.addItem(TypeId.EstimateItem, estimateItem2, ChangeMethod.RowAdd);
      subject.batchAddEnd();

      expect(trackableChangeAddRecordSpy).toHaveBeenCalledTimes(2);
      expect(trackableChangeAddRecordSpy.mock.calls[0][0]).toEqual(estimateItem.toDto());
      expect(trackableChangeAddRecordSpy.mock.calls[1][0]).toEqual(estimateItem2.toDto());
      expect(subject.estimate.estimateItems.getAll().length).toBe(2);

      // Verify the estimate items were updated correctly
      expect(estimateItem.createdBy).toBe(subject.userName);
      expect(estimateItem.createdById).toBe(subject.userEmail);
      expect(estimateItem2.createdBy).toBe(subject.userName);
      expect(estimateItem2.createdById).toBe(subject.userEmail);

      // Verify addEstimateItems was called with serialized TrackableChangeAddRecords
      expect(addEstimateItemsSpy).toHaveBeenCalledTimes(1);
      const payloads = addEstimateItemsSpy.mock.calls[addEstimateItemsSpy.mock.calls.length - 1][0] as string[];
      expect(payloads.length).toBe(2);

      const firstChangeData = JSON.parse(payloads[0]);
      expect(firstChangeData.baseItemId).toBe(subject.estimateId);
      expect(firstChangeData.typeIdOfRecord).toBe(EstimateItem.typeId);

      const secondChangeData = JSON.parse(payloads[1]);
      expect(secondChangeData.baseItemId).toBe(subject.estimateId);
      expect(secondChangeData.typeIdOfRecord).toBe(EstimateItem.typeId);
    });

    it('should batch add - service errors', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      expect(subject).toBeDefined();

      // eiSvc error
      jest.spyOn(eiSvc, 'add').mockReturnValue(throwError('error') as any);
      subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);

      //jest.spyOn(eiSvc, 'batchaddOldTakeoffService').mockReturnValue(throwError('error') as any);
      subject.batchAddBegin();
      subject.addItem(TypeId.EstimateItem, new EstimateItem(estimate, 'item'), ChangeMethod.RowAdd);
      subject.batchAddEnd();
    });
  });

  describe('batchUpdateEnd', () => {
    it('should batch update', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('item', 'item', EstimateItem.typeId, 'description');
      let trackableChangeUpdateT = new TrackableChangeUpdate('item', 'item', TotalsPageItem.typeId, 'name');
      let trackableChangeUpdateW = new TrackableChangeUpdate('item', 'item', WbsItem.typeId, 'name');

      expect(subject).toBeDefined();

      // Test handing empty batch
      subject.batchUpdateBegin();
      subject.batchUpdateEnd(() => {});

      //subject.wbsChangeCodeName = 'wbsItemsByCode';
      subject.batchUpdateBegin();
      subject.updateItem(
        TypeId.EstimateItem,
        new EstimateItem(estimate, 'item'),
        'description',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      subject.batchUpdateEnd(() => {});

      subject.batchUpdateBegin();
      subject.updateItem(
        TypeId.WbsItem,
        new WbsItem(estimate, 'item'),
        'name',
        trackableChangeUpdateW,
        ChangeMethod.RowUpdate
      );
      subject.batchUpdateEnd(() => {});

      subject.batchUpdateBegin();
      subject.updateItem(
        TypeId.TotalsPageItem,
        new TotalsPageItem(estimate, 'subtotal3', 'Total', 1, 0, 0, ['subtotal']),
        'name',
        trackableChangeUpdateT,
        ChangeMethod.RowUpdate
      );
      subject.batchUpdateEnd(() => {});
    });

    it('should batch update - service errors', () => {
      // COVERAGE_ONLY
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('item', 'item', EstimateItem.typeId, 'description');
      expect(subject).toBeDefined();

      // eiSvc error
      jest.spyOn(eiSvc, 'add').mockReturnValue(throwError('error') as any);
      subject.updateItem(
        TypeId.EstimateItem,
        new EstimateItem(estimate, 'item'),
        'description',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );

      // jest.spyOn(eiSvc, 'batchaddOldTakeoffService').mockReturnValue(throwError('error') as any);
      subject.batchUpdateBegin();
      subject.updateItem(
        TypeId.EstimateItem,
        new EstimateItem(estimate, 'item'),
        'description',
        trackableChangeUpdate,
        ChangeMethod.RowUpdate
      );
      subject.batchUpdateEnd();

      // else path
      subject.batchUpdateBegin();
      subject.batchUpdateBegin();
      subject.batchUpdateEnd();
    });

    it('should call batchUpdateTotalsPageItems and notify updated when batch-updating TotalsPageItems', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tcu = new TrackableChangeUpdate('subtotal1', 'subtotal1', TotalsPageItem.typeId, 'name');
      const totalsPageItem = new TotalsPageItem(estimate, 'subtotal1', 'Subtotal', 1, 0, 0, ['subtotal']);
      const batchUpdateSpy = jest.spyOn(totalSvc, 'batchUpdateTotalsPageItems');
      const updatedSpy = jest.spyOn(subject.ecNotifier.itemsUpdated$, 'next');

      subject.batchUpdateBegin();
      subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, 'name', tcu, ChangeMethod.RowUpdate);
      subject.batchUpdateEnd(() => {});

      expect(batchUpdateSpy).toHaveBeenCalledTimes(1);
      expect(updatedSpy).toHaveBeenCalled();
    });

    it('should notify updateFailed when batchUpdateTotalsPageItems returns an error', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tcu = new TrackableChangeUpdate('subtotal2', 'subtotal2', TotalsPageItem.typeId, 'name');
      const totalsPageItem = new TotalsPageItem(estimate, 'subtotal2', 'Subtotal', 1, 0, 0, ['subtotal']);
      jest
        .spyOn(totalSvc, 'batchUpdateTotalsPageItems')
        .mockReturnValue(throwError(new HttpErrorResponse({ status: 500 })) as any);
      const updateFailedSpy = jest.spyOn(subject.ecNotifier.itemsUpdateFailed$, 'next');

      subject.batchUpdateBegin();
      subject.updateItem(TypeId.TotalsPageItem, totalsPageItem, 'name', tcu, ChangeMethod.RowUpdate);
      subject.batchUpdateEnd(() => {});

      expect(updateFailedSpy).toHaveBeenCalled();
    });
  });

  describe('batchAddEnd TotalsPageItem', () => {
    it('should call batchAddTotalsPageItems and notify added when batch-adding TotalsPageItems', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tpi1 = new TotalsPageItem(estimate, 'tpi-1', 'Item1', 1, 0, 0, ['subtotal']);
      const tpi2 = new TotalsPageItem(estimate, 'tpi-2', 'Item2', 1, 0, 0, ['subtotal']);
      const batchAddSpy = jest.spyOn(totalSvc, 'batchAddTotalsPageItems');
      const addedSpy = jest.spyOn(subject.ecNotifier.itemsAdded$, 'next');

      subject.batchAddBegin();
      subject.addItem(TypeId.TotalsPageItem, tpi1, ChangeMethod.RowPaste);
      subject.addItem(TypeId.TotalsPageItem, tpi2, ChangeMethod.RowPaste);
      subject.batchAddEnd(() => {});

      expect(batchAddSpy).toHaveBeenCalledTimes(1);
      const dto = batchAddSpy.mock.calls[0][0] as any[];
      expect(dto.length).toBe(2);
      expect(addedSpy).toHaveBeenCalled();
    });

    it('should notify addFailed when batchAddTotalsPageItems returns an error', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tpi = new TotalsPageItem(estimate, 'tpi-err', 'ErrorItem', 1, 0, 0, ['subtotal']);
      jest
        .spyOn(totalSvc, 'batchAddTotalsPageItems')
        .mockReturnValue(throwError(new HttpErrorResponse({ status: 500 })) as any);
      const addFailedSpy = jest.spyOn(subject.ecNotifier.itemsAddFailed$, 'next');

      subject.batchAddBegin();
      subject.addItem(TypeId.TotalsPageItem, tpi, ChangeMethod.RowPaste);
      subject.batchAddEnd(() => {});

      expect(addFailedSpy).toHaveBeenCalled();
    });

    it('should call doneBatch but not notify added when batchAddTotalsPageItems returns 0', () => {
      // Covers the `if (result > 0)` branch — when result is 0, history/notify are skipped but doneBatch is still called
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tpi = new TotalsPageItem(estimate, 'tpi-zero', 'ZeroItem', 1, 0, 0, ['subtotal']);
      jest.spyOn(totalSvc, 'batchAddTotalsPageItems').mockReturnValue(of(0) as any);
      const addedSpy = jest.spyOn(subject.ecNotifier.itemsAdded$, 'next');
      let completedCalled = false;

      subject.batchAddBegin();
      subject.addItem(TypeId.TotalsPageItem, tpi, ChangeMethod.RowPaste);
      subject.batchAddEnd(() => {
        completedCalled = true;
      });

      expect(addedSpy).not.toHaveBeenCalled();
      expect(completedCalled).toBe(true);
    });
  });

  describe('batchDeleteEnd TotalsPageItem', () => {
    it('should call batchDeleteTotalsPageItemsByIds and notify deleted when batch-deleting TotalsPageItems', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tpi = new TotalsPageItem(estimate, 'del-1', 'ToDelete', 1, 0, 0, ['subtotal']);
      subject.estimate.totalsPageItems.add(tpi);
      const batchDeleteSpy = jest.spyOn(totalSvc, 'batchDeleteTotalsPageItemsByIds');
      const deletedSpy = jest.spyOn(subject.ecNotifier.itemsDeleted$, 'next');

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.TotalsPageItem, tpi, ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {});

      expect(batchDeleteSpy).toHaveBeenCalledTimes(1);
      expect(batchDeleteSpy.mock.calls[0][0]).toContain('del-1');
      expect(deletedSpy).toHaveBeenCalled();
    });

    it('should notify deleteFailed when batchDeleteTotalsPageItemsByIds returns an error', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tpi = new TotalsPageItem(estimate, 'del-err', 'ToDelete', 1, 0, 0, ['subtotal']);
      jest
        .spyOn(totalSvc, 'batchDeleteTotalsPageItemsByIds')
        .mockReturnValue(throwError(new HttpErrorResponse({ status: 500 })) as any);
      const deleteFailedSpy = jest.spyOn(subject.ecNotifier.itemsDeleteFailed$, 'next');

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.TotalsPageItem, tpi, ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {});

      expect(deleteFailedSpy).toHaveBeenCalled();
    });

    it('should call doneBatch but not remove items or notify deleted when batchDeleteTotalsPageItemsByIds returns 0', () => {
      // Covers the `if (result > 0)` branch — when result is 0, removeById/history/notify are skipped but doneBatch is still called
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const tpi = new TotalsPageItem(estimate, 'del-zero', 'ZeroDelete', 1, 0, 0, ['subtotal']);
      subject.estimate.totalsPageItems.add(tpi);
      jest.spyOn(totalSvc, 'batchDeleteTotalsPageItemsByIds').mockReturnValue(of(0) as any);
      const deletedSpy = jest.spyOn(subject.ecNotifier.itemsDeleted$, 'next');
      let completedCalled = false;

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.TotalsPageItem, tpi, ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {
        completedCalled = true;
      });

      expect(deletedSpy).not.toHaveBeenCalled();
      expect(subject.estimate.totalsPageItems.getById('del-zero')).toBeDefined();
      expect(completedCalled).toBe(true);
    });
  });

  describe('batchDeleteEnd WbsItem', () => {
    it('should call doneBatch even when deleteWbsEstimateIntersects returns a falsy result', () => {
      // Covers the fix that moved doneBatch outside the `if (result)` block for WbsItem deletes
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const wbsItem = new WbsItem(estimate, 'wbs-falsy', 'code', 'name');
      jest.spyOn(wbsLoadSave, 'deleteWbsEstimateIntersects').mockReturnValue(of(false) as any);
      const deletedSpy = jest.spyOn(subject.ecNotifier.itemsDeleted$, 'next');
      let completedCalled = false;

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {
        completedCalled = true;
      });

      // With falsy result: history/notify are NOT called but doneBatch IS
      expect(deletedSpy).not.toHaveBeenCalled();
      expect(completedCalled).toBe(true);
    });

    it('should write history and notify deleted when deleteWbsEstimateIntersects returns truthy', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const wbsItem = new WbsItem(estimate, 'wbs-truthy', 'code', 'name');
      jest.spyOn(wbsLoadSave, 'deleteWbsEstimateIntersects').mockReturnValue(of(true) as any);
      const deletedSpy = jest.spyOn(subject.ecNotifier.itemsDeleted$, 'next');

      subject.batchDeleteBegin();
      subject.deleteItem(TypeId.WbsItem, wbsItem, ChangeMethod.RowDelete);
      subject.batchDeleteEnd(() => {});

      expect(deletedSpy).toHaveBeenCalled();
    });
  });

  describe('general', () => {
    // I am not sure what this is for, it used to use a local copy of trackableChangeUpdate
    xit('Coverage', () => {
      const subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      let trackableChangeUpdate = new TrackableChangeUpdate('1', '1', TypeId.EstimateItem, 'field');
      trackableChangeUpdate.baseItemId = '1';
      trackableChangeUpdate.fromValues = { costItemsByCode: {}, wbsItemsByCode: {} };
      trackableChangeUpdate.toValues = { costItemsByCode: {}, wbsItemsByCode: {} };

      expect(trackableChangeUpdate.fromValues.costItemsByCode.length).toBeGreaterThan(0);
      expect(trackableChangeUpdate.fromValues.wbsItemsByCode.length).toBeGreaterThan(0);
      expect(trackableChangeUpdate.toValues.costItemsByCode.length).toBeGreaterThan(0);
      expect(trackableChangeUpdate.toValues.wbsItemsByCode.length).toBeGreaterThan(0);

      trackableChangeUpdate.typeIdOfRecord = TypeId.TotalsPageItem;
      trackableChangeUpdate.fromValues = { restrictToCostTypes: [], applyToMarkupsAndTotals: ['1'], conditions: [] };
      trackableChangeUpdate.toValues = {
        restrictToCostTypes: [],
        applyToMarkupsAndTotals: ['1'],
        conditions: [
          new ViewConditionInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String, ConditionCriteria.None),
        ],
      };

      expect(trackableChangeUpdate.fromValues.restrictToCostTypes.length).toBeGreaterThan(0);
      expect(trackableChangeUpdate.fromValues.applyToMarkupsAndTotals.length).toBeGreaterThan(0);
      expect(trackableChangeUpdate.toValues.restrictToCostTypes.length).toBeGreaterThan(0);
      expect(trackableChangeUpdate.toValues.applyToMarkupsAndTotals.length).toBeGreaterThan(0);
    });
  });

  describe('processChunkedEstimateItems', () => {
    it('should process items in chunks when there are many trackable changes', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      subject.maxItemsPerBatch = 2;
      subject.concurrencyLimit = 2;

      const estimateItem1 = new EstimateItem(subject.estimate, 'item1');
      const estimateItem2 = new EstimateItem(subject.estimate, 'item2');
      const estimateItem3 = new EstimateItem(subject.estimate, 'item3');
      const estimateItem4 = new EstimateItem(subject.estimate, 'item4');

      const trackableChanges = [
        new TrackableChangeAddRecord(estimateItem1, ChangeMethod.RowAdd),
        new TrackableChangeAddRecord(estimateItem2, ChangeMethod.RowAdd),
        new TrackableChangeAddRecord(estimateItem3, ChangeMethod.RowAdd),
        new TrackableChangeAddRecord(estimateItem4, ChangeMethod.RowAdd),
      ];

      const addEstimateItemsSpy = jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(of([]));

      const result = (subject as any).processChunkedEstimateItems(trackableChanges);

      let completed = false;
      result.subscribe({
        next: (data) => {
          expect(data).toBeDefined();
        },
        complete: () => {
          completed = true;
        },
      });

      expect(addEstimateItemsSpy).toHaveBeenCalledTimes(2); // Should be called twice due to batch size of 2
      expect(completed).toBeTruthy();

      const firstCallArgs = addEstimateItemsSpy.mock.calls[0][0] as string[];
      expect(firstCallArgs).toHaveLength(2);
      expect(firstCallArgs[0]).toContain('item1');
      expect(firstCallArgs[1]).toContain('item2');

      const secondCallArgs = addEstimateItemsSpy.mock.calls[1][0] as string[];
      expect(secondCallArgs).toHaveLength(2);
      expect(secondCallArgs[0]).toContain('item3');
      expect(secondCallArgs[1]).toContain('item4');
    });

    it('should handle empty arrays without calling addEstimateItems when processChunkedEstimateItems receives empty input', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      const addEstimateItemsSpy = jest.spyOn(eiSvc, 'addEstimateItems');

      const result = (subject as any).processChunkedEstimateItems([]);

      result.subscribe({
        next: (data) => {
          expect(data).toBeNull();
        },
      });
      expect(addEstimateItemsSpy).not.toHaveBeenCalled();
    });

    it('should propagate the error when addEstimateItems fails in processChunkedEstimateItems', () => {
      let subject = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const estimateItem = new EstimateItem(subject.estimate, 'errorItem');
      const trackableChanges = [new TrackableChangeAddRecord(estimateItem, ChangeMethod.RowAdd)];

      const testError = new Error('Test error');
      jest.spyOn(eiSvc, 'addEstimateItems').mockReturnValue(throwError(() => testError));

      const result = (subject as any).processChunkedEstimateItems(trackableChanges);

      let errorCaught = false;
      result.subscribe({
        error: (error) => {
          expect(error).toBe(testError);
          errorCaught = true;
        },
      });

      expect(errorCaught).toBeTruthy();
    });
  });

  describe('stripGrossFields', () => {
    it('should remove grossTotal and grossUnitCost from estimateItem and its costItems when stripGrossFields is called', () => {
      let subject = new EstimateItem(estimate, '1');
      subject.grossTotal = 11;
      subject.grossUnitCost = 22;
      let costItem = subject.createCostItem(new CostType(estimate, '2', 'Labor', 'Labor'));
      costItem.grossTotal = 33;
      costItem.grossUnitCost = 44;

      let stripped = EstimateDataAccess.stripGrossFields(subject);
      costItem = stripped.costItemsByCode['Labor'];

      expect(stripped.grossTotal).toBeUndefined();
      expect(stripped.grossUnitCost).toBeUndefined();

      expect(costItem.grossTotal).toBeUndefined();
      expect(costItem.grossUnitCost).toBeUndefined();
    });
  });
});
