import { BehaviorSubject, of, throwError } from 'rxjs';
import {
  MEPEstimateDto,
  MEPEstimateCustomPayload,
  EstimateService,
  EstimateItemService,
  EstimateTotalsService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  WbsHierarchy,
  WbsItem,
  WbsEstimateIntersectDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstDataCloner } from './estimate-data-cloner';
import { EstimateItem, EstimateItemParentHeader, EstimateItemParentFooter } from '../../data/estimate-item';
import { TotalsPageItem } from '../../data/totalspageitem';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';
import { TypeId } from '../../data/TypeId';
import { HttpErrorResponse } from '@angular/common/http';

describe('EstDataCloner', () => {
  const eid = '1';
  const newId = '2';

  // Records what the cloner reports back through its errorHandler / doneHandler callbacks.
  // Capturing into these arrays (instead of asserting inside the callbacks) is essential:
  // the callbacks fire from inside RxJS subscribers, where a thrown assertion is swallowed
  // and re-thrown asynchronously - so an in-callback expect() can never fail the test.
  type ErrorCall = { error: HttpErrorResponse; typeId: TypeId };
  type DoneCall = { success: boolean; updateMepEst: boolean };

  type ClonerConfig = Partial<{
    oldEst: MEPEstimateDto;
    newEst: MEPEstimateDto;
    hierarchies: WbsHierarchy[];
    intersects: WbsEstimateIntersectDto[];
    itemDtos: EstimateItemDto[];
    totalsDtos: TotalsPageItemDto[];
    eiSvc: EstimateItemService;
    etSvc: EstimateTotalsService;
    wbsLoadSave: WbsLoadSaveService;
    includeItems: boolean;
    includeTotalsPageItems: boolean;
    includeWbses: boolean;
    clearQuantities: boolean;
  }>;

  // WBS fixtures. estWh1/2/3 belong to the source estimate (clientId === eid) and are
  // therefore cloned; sysWh1 is a system hierarchy and is left untouched.
  const estWh1 = WbsHierarchy.createSimpleHierarchy('EstWh1', 2, eid);
  const estWh2 = WbsHierarchy.createSimpleHierarchy('EstWh2', 1, eid);
  const estWh3 = WbsHierarchy.createSimpleHierarchy('EstWh3', 1, eid);
  const sysWh1 = WbsHierarchy.createSimpleHierarchy('SysWh1', 1);
  const wei1 = createIntersect(estWh1.wbsTypes.last().wbsItems.last());
  const wei2 = createIntersect(estWh2.wbsTypes.last().wbsItems.last());
  const weis1 = createIntersect(sysWh1.wbsTypes.last().wbsItems.last());

  let mepEst: MEPEstimateDto;
  let newEst: MEPEstimateDto;
  let allWbsHierarchies: WbsHierarchy[];
  let wbsEstimateIntersectDtos: WbsEstimateIntersectDto[];
  let esSvc: EstimateService;
  let eiSvc: any;
  let etSvc: any;
  let wbsLoadSave: any;

  beforeEach(() => {
    jest.resetAllMocks();
    // restoreAllMocks must follow resetAllMocks so that spyOn interceptors from prior
    // tests are removed and restored to the original implementations.
    jest.restoreAllMocks();

    allWbsHierarchies = [estWh1, estWh2, estWh3, sysWh1];
    wbsEstimateIntersectDtos = [wei1, wei2, weis1];

    mepEst = new MEPEstimateDto();
    mepEst.id = eid;
    newEst = new MEPEstimateDto();
    newEst.id = newId;

    esSvc = undefined as unknown as EstimateService; // never exercised by these flows
    eiSvc = createEiServiceMock();
    etSvc = createEtServiceMock();
    wbsLoadSave = createWbsLoadSaveMock();
  });

  // -- helpers ---------------------------------------------------------------

  function createEiServiceMock(): any {
    return {
      addEstimateItems: jest.fn((items: any) => of(items)),
      getByEstimateId: jest.fn(() => of([])),
    };
  }

  function createEtServiceMock(): any {
    return {
      batchAddTotalsPageItems: jest.fn((items: object[]) => of(items)),
      batchUpdateTotalsPageItems: jest.fn((items: object[]) => of(items)),
      updateEstimateTotalsById: jest.fn((item: any) => of(item)),
      getEstimateTotalsByEstimateId: jest.fn(() => of([])),
    };
  }

  function createWbsLoadSaveMock(): any {
    return {
      updateWbsEstimateIntersects: jest.fn(() => of(true)),
      addOrUpdateWbsEstimateIntersects: jest.fn((items: any) => of(items)),
      batchAddWbsHierarchies: jest.fn((hiers: any[]) => of(hiers)),
      batchAddWbsItems: jest.fn((dtos: any[]) => of(dtos)),
      // Failure channels - BehaviorSubject(null) is the quiescent "no failure" emission;
      // a test calls .next({ error }) to simulate an asynchronous failure.
      wbsItemsCreateFailed$: new BehaviorSubject<any>(null),
      wbsHierarchiesCreateFailed$: new BehaviorSubject<any>(null),
      wbsItemIntersectsCreateFailed$: new BehaviorSubject<any>(null),
      wbsItemIntersectsUpdateFailed$: new BehaviorSubject<any>(null),
      wbsItemIntersectsUpdated$: new BehaviorSubject<any>(null),
      wbsItemIntersectsDeleted$: new BehaviorSubject<any>(null),
      wbsItemIntersectsLoadFailed$: new BehaviorSubject<any>(null),
      wbsHierarchiesLoadFailed$: new BehaviorSubject<any>(null),
      getWbsHierarchies: jest.fn(() => of([])),
      getAllWbsEstimateIntersects: jest.fn(() => of([])),
      clearLoadIntersectsFailed: jest.fn(),
      clearUpdatedWbsItemIntersects: jest.fn(),
      clearUpdateWbsItemIntersectsFailed: jest.fn(),
      clearDeletedWbsItemIntersects: jest.fn(),
      clearDeletedWbsItemIntersectsFailed: jest.fn(),
      clearCreatedWbsHierarchies: jest.fn(),
      clearCreateWbsHierarchiesFailed: jest.fn(),
      clearCreateWbsItemsFailed: jest.fn(),
    };
  }

  function buildCloner(config: ClonerConfig = {}) {
    const errorCalls: ErrorCall[] = [];
    const doneCalls: DoneCall[] = [];

    const subject = new EstDataCloner(
      config.oldEst ?? mepEst,
      config.newEst ?? newEst,
      config.hierarchies ?? allWbsHierarchies,
      config.intersects ?? wbsEstimateIntersectDtos,
      config.itemDtos ?? [],
      config.totalsDtos ?? [],
      esSvc,
      (config.eiSvc as EstimateItemService) ?? eiSvc,
      (config.etSvc as EstimateTotalsService) ?? etSvc,
      (config.wbsLoadSave as WbsLoadSaveService) ?? wbsLoadSave,
      (error, typeId) => errorCalls.push({ error, typeId }),
      (success, updateMepEst) => doneCalls.push({ success, updateMepEst })
    );

    if (config.includeItems !== undefined) subject.includeItems = config.includeItems;
    if (config.includeTotalsPageItems !== undefined) subject.includeTotalsPageItems = config.includeTotalsPageItems;
    if (config.includeWbses !== undefined) subject.includeWbses = config.includeWbses;
    if (config.clearQuantities !== undefined) subject.clearQuantities = config.clearQuantities;

    return { subject, errorCalls, doneCalls };
  }

  function createIntersect(wbs: WbsItem) {
    const wei = new WbsEstimateIntersectDto();
    wei.estimateId = eid;
    wei.wbsId = wbs.id;
    wei.wbsTypeId = wbs.wbsTypeId;
    return wei;
  }

  function payloadWith(overrides: Partial<{ attributeWbsTypeIds: string[]; alternateWbsTypeIds: string[] }>): string {
    const payload = new MEPEstimateCustomPayload();
    payload.jobEstimate.jobSize = 10000;
    payload.jobEstimate.jobUnit = 'sqft';
    if (overrides.attributeWbsTypeIds) payload.wbs.attributeWbsTypeIds = overrides.attributeWbsTypeIds;
    if (overrides.alternateWbsTypeIds) payload.wbs.alternateWbsTypeIds = overrides.alternateWbsTypeIds;
    return payload.toString();
  }

  // --------------------------------------------------------------------------

  describe('duplicate', () => {
    describe('successful cloning', () => {
      it('should report success without marking the estimate dirty when nothing is included', () => {
        // Arrange
        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
          clearQuantities: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should persist hierarchies, items and totals and report success when full cloning is enabled', () => {
        // Arrange
        mepEst.customPayload = newEst.customPayload = payloadWith({
          attributeWbsTypeIds: [estWh1.wbsTypes.last().id, sysWh1.wbsTypes.last().id],
          alternateWbsTypeIds: [estWh1.wbsTypes.last().id],
        });

        const item1 = new EstimateItem(eid, '1');
        item1.workBreakDownIds = { [estWh1.wbsTypes.last().code]: estWh1.wbsTypes.last().wbsItems.last().id };
        item1.takeoffQuantity = 200;
        const item2 = new EstimateItem(eid, '2');
        item2.workBreakDownIds = { [estWh2.wbsTypes.last().code]: estWh2.wbsTypes.last().wbsItems.last().id };
        const assmHeader = new EstimateItemParentHeader(eid, '3');
        const assmFooter = new EstimateItemParentFooter(eid, '4');

        const tpitem = new TotalsPageItem(eid, 'tpi_id7');
        const tpitem2 = new TotalsPageItem(eid, 'tpi_id8');
        tpitem2.applyToMarkupsAndTotals[0] = tpitem.id;

        const itemDtos = [item1, assmHeader, item2, assmFooter].map((i) => i.toDto() as EstimateItemDto);
        const totalsDtos = [tpitem, tpitem2].map((i) => i.toDto() as TotalsPageItemDto);

        const { subject, errorCalls, doneCalls } = buildCloner({ itemDtos, totalsDtos, clearQuantities: false });

        // Act
        subject.duplicate();

        // Assert: success reported, estimate flagged dirty, WBS persisted
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: true }]);
        expect(wbsLoadSave.batchAddWbsHierarchies).toHaveBeenCalledTimes(1);
        expect(wbsLoadSave.batchAddWbsItems).toHaveBeenCalledTimes(1);
        expect(eiSvc.addEstimateItems).toHaveBeenCalled();
        expect(etSvc.batchAddTotalsPageItems).toHaveBeenCalled();

        // Estimate-type WBS ids in the payload are replaced with cloned ids (counts preserved).
        const updatedPayload = JSON.parse(newEst.customPayload);
        expect(updatedPayload.wbs.attributeWbsTypeIds.length).toBe(2);
        expect(updatedPayload.wbs.alternateWbsTypeIds.length).toBe(1);
      });

      it('should keep only system WBS ids in the payload when WBS are not included', () => {
        // Arrange
        mepEst.customPayload = newEst.customPayload = payloadWith({
          attributeWbsTypeIds: [estWh1.wbsTypes.last().id, sysWh1.wbsTypes.last().id],
          alternateWbsTypeIds: [estWh1.wbsTypes.last().id],
        });

        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert: est-type attribute/alternate ids are dropped, sys-type attribute kept
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: true }]);
        const payload = JSON.parse(newEst.customPayload);
        expect(payload.wbs.attributeWbsTypeIds.length).toBe(1);
        expect(payload.wbs.alternateWbsTypeIds.length).toBe(0);
      });

      it('should zero takeoff quantities and report success when clearQuantities is true', () => {
        // Arrange
        const item = new EstimateItem(eid, 'qi-1');
        item.takeoffQuantity = 42;
        const itemDtos = [item].map((i) => i.toDto() as EstimateItemDto);

        const { subject, errorCalls, doneCalls } = buildCloner({
          itemDtos,
          includeWbses: false,
          clearQuantities: true,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should not report the new estimate as dirty when the payload references an unknown WBS type', () => {
        // Arrange: an attribute id that exists in no hierarchy exercises getWtInfoById's not-found path.
        mepEst.customPayload = newEst.customPayload = payloadWith({ attributeWbsTypeIds: ['unknown-wbs-type-id'] });

        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert: no match -> nothing to remap -> success, not dirty
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should not clone or persist estimate items when includeItems is false even if item dtos are supplied', () => {
        // Arrange: item dtos are provided but the flag opts out of item cloning.
        const item = new EstimateItem(eid, 'gated-item');
        const itemDtos = [item].map((i) => i.toDto() as EstimateItemDto);
        const { subject, errorCalls, doneCalls } = buildCloner({
          itemDtos,
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert: the item branch is skipped entirely, so nothing is sent to the item service.
        expect(eiSvc.addEstimateItems).not.toHaveBeenCalled();
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should not clone or persist totals page items when includeTotalsPageItems is false even if totals dtos are supplied', () => {
        // Arrange: totals dtos are provided but the flag opts out of totals cloning.
        const tpitem = new TotalsPageItem(eid, 'gated-tpi');
        const totalsDtos = [tpitem].map((i) => i.toDto() as TotalsPageItemDto);
        const { subject, errorCalls, doneCalls } = buildCloner({
          totalsDtos,
          includeTotalsPageItems: false,
          includeItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(etSvc.batchAddTotalsPageItems).not.toHaveBeenCalled();
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });
    });

    describe('estimate item WBS id remapping', () => {
      // These tests verify that after cloning, each cloned EstimateItem's workBreakDownIds
      // contains the IDs of the *newly-cloned* WBS items — not the original ones.
      // The mechanism: setupWbsDtos populates wtMap as "typeCode:oldItemId" -> "typeCode:newItemId";
      // cloneEstimateItems looks up each entry and replaces the value.

      // cloneEstimateItems populates wbsItemsByCode on each EstimateItem with the correct IDs.
      // When toDto() is later called by EstimateDataAccess.batchAddEnd, copyToWorkBreakDownIds
      // resets workBreakDownIds to {} (the bare internal Estimate has no wbsTypes, so no entries
      // are rebuilt), and the else-if branch serialises wbsItemsByCode into dto.workBreakDownIds.
      // extractWorkBreakDownIds reads that field to verify the remapping.
      function extractWorkBreakDownIds(calls: jest.Mock): Record<string, string>[] {
        // addEstimateItems receives string[] of JSON-serialised TrackableChangeAddRecord objects.
        // Each record's addedRecord field is the EstimateItem DTO, which contains workBreakDownIds.
        // cloneEstimateItems populates wbsItemsByCode on each item; toDto() serialises that
        // into the workBreakDownIds DTO field via the else-if branch (copyToWorkBreakDownIds resets
        // workBreakDownIds to {} since the bare Estimate has no wbsTypes, so wbsItemsByCode wins).
        return calls.mock.calls
          .flatMap((callArgs: any[]) => callArgs[0] as string[])
          .map((payload: string) => JSON.parse(payload))
          .map((tc: any) => tc.addedRecord?.workBreakDownIds ?? {});
      }

      it('should remap estimate-type WBS item IDs to the cloned item IDs on each cloned estimate item', () => {
        // Arrange
        const estTypeCode = estWh1.wbsTypes.last().code;
        const originalWbsItemId = estWh1.wbsTypes.last().wbsItems.last().id;

        const item = new EstimateItem(eid, 'remap-1');
        item.workBreakDownIds = { [estTypeCode]: originalWbsItemId };

        const itemDtos = [item].map((i) => i.toDto() as EstimateItemDto);
        const { subject, errorCalls, doneCalls } = buildCloner({ itemDtos, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert: no error, save succeeded
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);

        // The IDs of the WBS items that were persisted for the cloned WBS hierarchies
        const persistedWbsItemIds: string[] = (wbsLoadSave.batchAddWbsItems.mock.calls[0][0] as any[]).map(
          (dto: any) => dto.id
        );

        // The workBreakDownIds on the cloned estimate item must point to one of the newly-
        // cloned WBS item IDs (i.e. an ID sent to batchAddWbsItems), not the original one.
        const clonedWbsIds = extractWorkBreakDownIds(eiSvc.addEstimateItems);
        const clonedEstItemWbsId = clonedWbsIds[0]?.[estTypeCode];
        expect(clonedEstItemWbsId).toBeDefined();
        expect(clonedEstItemWbsId).not.toBe(originalWbsItemId);
        expect(persistedWbsItemIds).toContain(clonedEstItemWbsId);
      });

      it('should preserve system WBS item IDs unchanged on cloned estimate items', () => {
        // Arrange: a system-scoped WBS item is not cloned; its ID must be copied verbatim.
        const sysTypeCode = sysWh1.wbsTypes.last().code;
        const sysWbsItemId = sysWh1.wbsTypes.last().wbsItems.last().id;

        const item = new EstimateItem(eid, 'sys-1');
        item.workBreakDownIds = { [sysTypeCode]: sysWbsItemId };

        const itemDtos = [item].map((i) => i.toDto() as EstimateItemDto);
        const { subject, errorCalls, doneCalls } = buildCloner({ itemDtos, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);

        const clonedWbsIds = extractWorkBreakDownIds(eiSvc.addEstimateItems);
        expect(clonedWbsIds[0]?.[sysTypeCode]).toBe(sysWbsItemId);
      });

      it('should keep estimate-type WBS item IDs verbatim on cloned items when includeWbses is false', () => {
        // Arrange: when WBS are not cloned, clonedEstWbsHierarchyDtos is empty so est-type
        // WBS ids are not remapped — they are copied verbatim into wbsItemsByCode instead.
        const estTypeCode = estWh1.wbsTypes.last().code;
        const originalWbsItemId = estWh1.wbsTypes.last().wbsItems.last().id;

        const item = new EstimateItem(eid, 'noWbs-1');
        item.workBreakDownIds = { [estTypeCode]: originalWbsItemId };

        const itemDtos = [item].map((i) => i.toDto() as EstimateItemDto);
        const { subject, errorCalls, doneCalls } = buildCloner({
          itemDtos,
          includeWbses: false,
          includeTotalsPageItems: false,
        });

        // Act
        subject.duplicate();

        // Assert: original ID kept unchanged because the WBS remapping block is skipped
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);

        const clonedWbsIds = extractWorkBreakDownIds(eiSvc.addEstimateItems);
        expect(clonedWbsIds[0]?.[estTypeCode]).toBe(originalWbsItemId);
      });
    });

    describe('WBS persistence failures', () => {
      it('should report a WbsHierarchy error when batchAddWbsHierarchies returns the wrong count', () => {
        // Arrange: returning fewer hierarchies than were sent is treated as a failure.
        wbsLoadSave.batchAddWbsHierarchies.mockReturnValue(of([]));
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(wbsLoadSave.batchAddWbsHierarchies).toHaveBeenCalledTimes(1);
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.WbsHierarchy);
        expect(errorCalls[0].error.statusText).toBe('WBS hierarchy count mismatch');
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should report a WbsItem error when batchAddWbsItems returns the wrong count', () => {
        // Arrange
        wbsLoadSave.batchAddWbsItems.mockReturnValue(of([]));
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(wbsLoadSave.batchAddWbsItems).toHaveBeenCalledTimes(1);
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.WbsItem);
        expect(errorCalls[0].error.statusText).toBe('WBS item count mismatch');
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should report a WbsEstimateIntersect error when addOrUpdateWbsEstimateIntersects returns the wrong count', () => {
        // Arrange
        wbsLoadSave.addOrUpdateWbsEstimateIntersects.mockReturnValue(of([]));
        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(wbsLoadSave.addOrUpdateWbsEstimateIntersects).toHaveBeenCalledTimes(1);
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.WbsEstimateIntersect);
        expect(errorCalls[0].error.statusText).toBe('WBS intersect count mismatch');
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should surface the original error when batchAddWbsHierarchies fails', () => {
        // Arrange
        const httpError = new HttpErrorResponse({ error: 'batchAddWbsHierarchies', status: 400 });
        wbsLoadSave.batchAddWbsHierarchies.mockReturnValue(throwError(() => httpError));
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([{ error: httpError, typeId: TypeId.WbsHierarchy }]);
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should surface the original error when batchAddWbsItems fails', () => {
        // Arrange
        const httpError = new HttpErrorResponse({ error: 'batchAddWbsItems', status: 400 });
        wbsLoadSave.batchAddWbsItems.mockReturnValue(throwError(() => httpError));
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([{ error: httpError, typeId: TypeId.WbsItem }]);
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should surface the original error when addOrUpdateWbsEstimateIntersects fails', () => {
        // Arrange
        const httpError = new HttpErrorResponse({ error: 'addOrUpdateWbsEstimateIntersects', status: 400 });
        wbsLoadSave.addOrUpdateWbsEstimateIntersects.mockReturnValue(throwError(() => httpError));
        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([{ error: httpError, typeId: TypeId.WbsEstimateIntersect }]);
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should stop after the first failing WBS step in the chain', () => {
        // Arrange: hierarchies fail, so items/intersects must never be attempted.
        wbsLoadSave.batchAddWbsHierarchies.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
        const { subject } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(wbsLoadSave.batchAddWbsItems).not.toHaveBeenCalled();
        expect(wbsLoadSave.addOrUpdateWbsEstimateIntersects).not.toHaveBeenCalled();
      });
    });

    describe('estimate item and totals failures', () => {
      it('should report an EstimateItem error and never report success when the item save fails', () => {
        // Arrange: WBS succeed, then the estimate item save fails - success must not be reported.
        eiSvc.addEstimateItems.mockReturnValue(
          throwError(() => new HttpErrorResponse({ error: 'addEstimateItems', status: 500 }))
        );
        const item = new EstimateItem(eid, 'af-1');
        const itemDtos = [item].map((i) => i.toDto() as EstimateItemDto);

        const { subject, errorCalls, doneCalls } = buildCloner({
          itemDtos,
          includeWbses: false,
          includeTotalsPageItems: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.EstimateItem);
        expect(errorCalls[0].error.error).toBe('addEstimateItems');
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
        expect(doneCalls).not.toContainEqual({ success: true, updateMepEst: expect.anything() });
      });

      it('should report a TotalsPageItem error and never report success when the totals save fails', () => {
        // Arrange
        etSvc.batchAddTotalsPageItems.mockReturnValue(
          throwError(() => new HttpErrorResponse({ error: 'batchAddTotalsPageItems', status: 500 }))
        );
        const tpitem = new TotalsPageItem(eid, 'tpi-1');
        const totalsDtos = [tpitem].map((i) => i.toDto() as TotalsPageItemDto);

        const { subject, errorCalls, doneCalls } = buildCloner({
          totalsDtos,
          includeWbses: false,
          includeItems: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.TotalsPageItem);
        expect(errorCalls[0].error.error).toBe('batchAddTotalsPageItems');
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
        expect(doneCalls).not.toContainEqual({ success: true, updateMepEst: expect.anything() });
      });
    });

    describe('asynchronous failure channels', () => {
      it('should report a WbsHierarchy error when wbsHierarchiesCreateFailed$ emits during the save', () => {
        // Arrange: the create call "succeeds" but the service also pushes onto its failure subject.
        wbsLoadSave.batchAddWbsHierarchies.mockImplementation((hiers: any[]) => {
          wbsLoadSave.wbsHierarchiesCreateFailed$.next({ error: new HttpErrorResponse({ status: 503 }) });
          return of(hiers);
        });
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.WbsHierarchy);
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should report a WbsEstimateIntersect error when wbsItemIntersectsUpdateFailed$ emits during the save', () => {
        // Arrange
        wbsLoadSave.addOrUpdateWbsEstimateIntersects.mockImplementation((items: any[]) => {
          wbsLoadSave.wbsItemIntersectsUpdateFailed$.next({ error: new HttpErrorResponse({ status: 422 }) });
          return of(items);
        });
        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toHaveLength(1);
        expect(errorCalls[0].typeId).toBe(TypeId.WbsEstimateIntersect);
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });

      it('should ignore a non-error (null) emission on the wbs failure subjects during the save', () => {
        // Arrange: the services emit a benign null on their failure subjects (e.g. a clear)
        // while succeeding - this must not be treated as a failure.
        wbsLoadSave.batchAddWbsHierarchies.mockImplementation((hiers: any[]) => {
          wbsLoadSave.wbsHierarchiesCreateFailed$.next(null);
          return of(hiers);
        });
        wbsLoadSave.addOrUpdateWbsEstimateIntersects.mockImplementation((items: any[]) => {
          wbsLoadSave.wbsItemIntersectsUpdateFailed$.next(null);
          return of(items);
        });
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should report the failure only once when it surfaces on both the chain and a failure subject', () => {
        // Arrange: batchAddWbsHierarchies both pushes onto the failure subject AND errors the chain,
        // so processError is reached twice - the re-entry guard must collapse it to a single report.
        wbsLoadSave.batchAddWbsHierarchies.mockImplementation(() => {
          wbsLoadSave.wbsHierarchiesCreateFailed$.next({ error: new HttpErrorResponse({ status: 503 }) });
          return throwError(() => new HttpErrorResponse({ status: 503 }));
        });
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toHaveLength(1);
        expect(doneCalls).toEqual([{ success: false, updateMepEst: false }]);
      });
    });

    describe('subscription lifecycle', () => {
      // wbsLoadSave is a providedIn:'root' singleton and its failure channels are
      // BehaviorSubjects, so they retain the last failure across operations. These tests
      // guard against (a) a stale value poisoning a fresh clone on subscribe, and
      // (b) a completed clone still reacting to a later, unrelated failure.

      it('should ignore a stale hierarchy failure already held by the subject when a new clone starts', () => {
        // Arrange: a prior operation left an error on the singleton failure subject.
        wbsLoadSave.wbsHierarchiesCreateFailed$.next({ error: new HttpErrorResponse({ status: 500 }) });
        const { subject, errorCalls, doneCalls } = buildCloner({ includeItems: false, includeTotalsPageItems: false });

        // Act
        subject.duplicate();

        // Assert: the replayed seed is skipped, so the clone is not failed by the stale error.
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should ignore a stale intersect failure already held by the subject when a new clone starts', () => {
        // Arrange
        wbsLoadSave.wbsItemIntersectsUpdateFailed$.next({ error: new HttpErrorResponse({ status: 500 }) });
        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });

        // Act
        subject.duplicate();

        // Assert
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });

      it('should stop reacting to wbs failure subjects once the clone has completed', () => {
        // Arrange: a clone that completes successfully.
        const { subject, errorCalls, doneCalls } = buildCloner({
          includeItems: false,
          includeTotalsPageItems: false,
          includeWbses: false,
        });
        subject.duplicate();
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);

        // Act: a later, unrelated failure surfaces on the singleton subject.
        wbsLoadSave.wbsHierarchiesCreateFailed$.next({ error: new HttpErrorResponse({ status: 500 }) });

        // Assert: the completed clone has torn down, so its handlers do not fire again.
        expect(errorCalls).toEqual([]);
        expect(doneCalls).toEqual([{ success: true, updateMepEst: false }]);
      });
    });
  });
});
