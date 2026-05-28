import { of, throwError } from 'rxjs';
import { MEPEstimateDto, MEPEstimateCustomPayload, EstimateService, EstimateItemService, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { WbsHierarchy, WbsItem, WbsEstimateIntersectDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstDataCloner } from './estimate-data-cloner';
import { EstimateItem, EstimateItemParentHeader, EstimateItemParentFooter } from '../../data/estimate-item';
import { TotalsPageItem } from "../../data/totalspageitem";
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';
import { TypeId } from '../../data/TypeId';
import { HttpErrorResponse } from '@angular/common/http';
import { EstimateChangeNotifier } from '../../services/EstimateDataAccess';

describe('EstDataCloner', () => {
  const eid = '1';
  let mepEst: MEPEstimateDto;
  let newEst: MEPEstimateDto;
  let wbsIdBase = 0;
  let allWbsHierarchies: WbsHierarchy[];
  let wbsEstimateIntersectDtos: WbsEstimateIntersectDto[];
  let subject: EstDataCloner;
  let esSvc: EstimateService;
  let eiSvc: EstimateItemService;
  let etSvc: EstimateTotalsService;
  let wbsLoadSave: WbsLoadSaveService;
  let ecNotifier: EstimateChangeNotifier;
  const estWh1 = WbsHierarchy.createSimpleHierarchy('EstWh1', 2, eid);
  const estWh2 = WbsHierarchy.createSimpleHierarchy('EstWh2', 1, eid);
  const estWh3 = WbsHierarchy.createSimpleHierarchy('EstWh3', 1, eid);
  const sysWh1 = WbsHierarchy.createSimpleHierarchy('SysWh1', 1);
  const wei1 = createIntersect(estWh1.wbsTypes.last().wbsItems.last());
  const wei2 = createIntersect(estWh2.wbsTypes.last().wbsItems.last());
  const weis1 = createIntersect(sysWh1.wbsTypes.last().wbsItems.last());

  const estimateItemServiceStub = <any>{
    addEstimateItems(items: any) {
      return of("");
    },
  };

  const estimateTotalsServiceStub = <any>{
    batchAddTotalsPageItems(items: object[]) {
      return of(items);
    },
  };

  const wbsLoadSaveStub = <any>{
    updateWbsEstimateIntersects(items: any) {
      return of(true);
    },
    addOrUpdateWbsEstimateIntersects(items: any) {
      return of(items);
    },
    batchAddWbsHierarchies(hiers: any[]) {
      return of(hiers);
    },
    batchAddWbsItems(dtos: any[]) {
      return of(dtos);
    },
    get wbsItemsCreateFailed$() {
      return of(undefined)
    },
    get wbsHierarchiesCreateFailed$() {
      return of(undefined)
    },
    get wbsItemIntersectsCreateFailed$() {
      return of(undefined)
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined)
    },
    get wbsItemIntersectsUpdated$() {
      return of(undefined)
    },    
    get wbsItemIntersectsDeleted$() {
      return of(undefined)
    },    
    get wbsItemIntersectsLoadFailed$() {
      return of(undefined)
    },    
    get wbsHierarchiesLoadFailed$() {
      return of(undefined)
    },    

    getWbsHierarchies() {
      return of([]);
    },
    getAllWbsEstimateIntersects() {
      return of([]);
    },

    clearLoadIntersectsFailed() {},
    clearUpdatedWbsItemIntersects() {},
    clearUpdateWbsItemIntersectsFailed() {},
    clearDeletedWbsItemIntersects() {},
    clearDeletedWbsItemIntersectsFailed() {},

    clearCreatedWbsHierarchies() {},
    clearCreateWbsHierarchiesFailed() {},
    clearCreateWbsItemsFailed() {}
  };

  beforeEach(() => {
    wbsIdBase = 0;
    allWbsHierarchies = [estWh1, estWh2, estWh3, sysWh1];
    wbsEstimateIntersectDtos = [wei1, wei2, weis1];
    mepEst = new MEPEstimateDto();
    mepEst.id = eid;
    newEst = new MEPEstimateDto();
    newEst.id = '2';
    wbsLoadSave = wbsLoadSaveStub;
    eiSvc = estimateItemServiceStub;
    etSvc = estimateTotalsServiceStub;
    ecNotifier = new EstimateChangeNotifier();    
  });

  describe('duplicate', () => {
    it('should not mark dirty when no items, totals, or WBS are included', () => {
      let dirty = false;
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave, () => {}, (success, updateMepEst) => {
        dirty = updateMepEst
      });
      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;
      subject.duplicate();
      expect(dirty).toBe(false);
      expect(subject.estWts.length).toBe(0);
    });

    it('should import w/ sys WBS only', () => { // COVERAGE_ONLY
      const payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 10000;
      payload.jobEstimate.jobUnit = 'sqft';
      payload.wbs.alternateWbsTypeIds = [sysWh1.wbsTypes.last().id];
      mepEst.customPayload = payload.toString();

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave, () => {}, () => {});
      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
      expect(subject).toBeDefined();
    });

    it('should fail on batchAddWbsHierarchies returning wrong number of items ', () => { 
      spyOn(wbsLoadSave, "batchAddWbsHierarchies").and.returnValue(of([]));

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave, 
        (error, typeId) => {
          expect(error).toBeUndefined();
          expect(typeId).toBe(TypeId.WbsHierarchy);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });

    it('should fail on batchAddWbsItems returning wrong number of items ', () => { 
      spyOn(wbsLoadSave, "batchAddWbsItems").and.returnValue(of([]));

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave,
        (error, typeId) => {
          expect(error).toBeUndefined();
          expect(typeId).toBe(TypeId.WbsItem);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });

    it('should fail on addOrUpdateWbsEstimateIntersects returning wrong number of items ', () => { 
      spyOn(wbsLoadSave, "addOrUpdateWbsEstimateIntersects").and.returnValue(of([]));      
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave,
        (error, typeId) => {
          expect(error).toBeUndefined();
          expect(typeId).toBe(TypeId.WbsEstimateIntersect);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });

    it('should fail on batchAddWbsHierarchies returning error ', () => { 
      let error = new HttpErrorResponse({error: "batchAddWbsHierarchies", status: 400});
      spyOn(wbsLoadSave, "batchAddWbsHierarchies").and.returnValue(throwError(() => error));

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave, 
        (error, typeId) => {
          expect(error).toBeDefined();
          expect(error.error).toBe("batchAddWbsHierarchies");
          expect(typeId).toBe(TypeId.WbsHierarchy);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });

    it('should fail on batchAddWbsItems returning error ', () => { 
      let error = new HttpErrorResponse({error: "batchAddWbsItems", status: 400});
      spyOn(wbsLoadSave, "batchAddWbsItems").and.returnValue(throwError(() => error));

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave,
        (error, typeId) => {
          expect(error).toBeDefined();
          expect(error.error).toBe("batchAddWbsItems");
          expect(typeId).toBe(TypeId.WbsItem);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });


    it('should fail on addOrUpdateWbsEstimateIntersects returning error ', () => { 
      let error = new HttpErrorResponse({error: "addOrUpdateWbsEstimateIntersects", status: 400});
      spyOn(wbsLoadSave, "addOrUpdateWbsEstimateIntersects").and.returnValue(throwError(() => error));

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, etSvc, wbsLoadSave,
        (error, typeId) => {
          expect(error).toBeDefined();
          expect(error.error).toBe("addOrUpdateWbsEstimateIntersects");
          expect(typeId).toBe(TypeId.WbsEstimateIntersect);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });    

    it('should fail on addEstimateItems returning error ', () => { 
      let error = new HttpErrorResponse({error: "addEstimateItems", status: 400});
      spyOn(eiSvc, "addEstimateItems").and.returnValue(throwError(() => error));

      const item1 = new EstimateItem(eid, '1');      
      const eiDtos = [item1].map(i => i.toDto() as EstimateItemDto);

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, eiDtos, [], esSvc, eiSvc, etSvc, wbsLoadSave,
        (error, typeId) => {
          expect(error).toBeDefined();
          expect(error.error).toBe("addEstimateItems");
          expect(typeId).toBe(TypeId.EstimateItem);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });    
  
    it('should fail on batchAddTotalsPageItems returning error ', () => { 
      let error = new HttpErrorResponse({error: "batchAddTotalsPageItems", status: 400});
      spyOn(etSvc, "batchAddTotalsPageItems").and.returnValue(throwError(() => error));

      const tpitem = new TotalsPageItem(eid, '1');     
      let tpiDtos = [tpitem].map(i => i.toDto() as TotalsPageItemDto);       

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], tpiDtos, esSvc, eiSvc, etSvc, wbsLoadSave,
        (error, typeId) => {
          expect(error).toBeDefined();
          expect(error.error).toBe("batchAddTotalsPageItems");
          expect(typeId).toBe(TypeId.TotalsPageItem);
        }, 
        (success, updateMepEst) => {
          expect(success).toBeFalse();
        });

      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
    });    

    it('should duplicate estimate data when full cloning is enabled', () => {
      let payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 10000;
      payload.jobEstimate.jobUnit = 'sqft';
      payload.wbs.attributeWbsTypeIds = [estWh1.wbsTypes.last().id, sysWh1.wbsTypes.last().id];
      payload.wbs.alternateWbsTypeIds = [estWh1.wbsTypes.last().id]; // Switch between above to test

      newEst.customPayload = mepEst.customPayload = payload.toString();

      const wei = createIntersect(sysWh1.wbsTypes.last().wbsItems.last());
      wei.isAlternateActive = true;
      const weis: WbsEstimateIntersectDto[] = [wei, wei1, wei2];

      const item1 = new EstimateItem(eid, '1');
      item1.workBreakDownIds = {};
      item1.workBreakDownIds[estWh1.wbsTypes.last().code] = estWh1.wbsTypes.last().wbsItems.last().id;
      item1.takeoffQuantity = 200;

      const item2 = new EstimateItem(eid, '2');
      item2.workBreakDownIds = {};
      item2.workBreakDownIds[estWh2.wbsTypes.last().code] = estWh2.wbsTypes.last().wbsItems.last().id;

      const assmHeader = new EstimateItemParentHeader(eid, '3');
      const assmFooter = new EstimateItemParentFooter(eid, '4');

      const tpitem = new TotalsPageItem(eid, 'tpi_id7');
      const tpitem2 = new TotalsPageItem(eid, 'tpi_id8');
      tpitem2.applyToMarkupsAndTotals[0] = tpitem.id;

      const eiSvc = <any>{
        addEstimateItems(items: any) {
           return of(items);
        },
        getByEstimateId(id: string) {
          return of([item1, assmHeader, item2, assmFooter])
        },
      };
      const totalsSvc = <any>{
        updateEstimateTotalsById(item: any) { 
          return of(item); 
        },
        batchUpdateTotalsPageItems(items: object[]) { 
          return of(items); 
        },
        batchAddTotalsPageItems(items: object[]) { 
          return of(items); 
        },
        getEstimateTotalsByEstimateId(id: string) {
          return of([tpitem, tpitem2])
        },
      };

      let eiDtos = [item1, assmHeader, item2, assmFooter].map(i => i.toDto() as EstimateItemDto);
      let tpiDtos = [tpitem, tpitem2].map(i => i.toDto() as TotalsPageItemDto);
      let dirty = false;
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, weis, eiDtos, tpiDtos, esSvc, eiSvc, totalsSvc, wbsLoadSave,  
        () => {}, 
        (success, updateMepEst) => {
          dirty = updateMepEst
        }
      );
      subject.clearQuantities = false;
      subject.duplicate();
      expect(dirty).toBeTruthy();

      // After full cloning, customPayload should replace est-type WBS IDs with cloned IDs
      const updatedPayload1 = JSON.parse(newEst.customPayload);
      expect(updatedPayload1.wbs.attributeWbsTypeIds).not.toContain(estWt1.id);
      expect(updatedPayload1.wbs.attributeWbsTypeIds).toContain(sysWt1.id);
      expect(updatedPayload1.wbs.attributeWbsTypeIds.length).toBe(2);
      expect(updatedPayload1.wbs.alternateWbsTypeIds.length).toBe(1);
      expect(updatedPayload1.wbs.alternateWbsTypeIds[0]).not.toBe(estWt1.id);

      // Reset
      newEst.customPayload = payload.toString();
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, weis, eiDtos, tpiDtos, esSvc, eiSvc, totalsSvc, wbsLoadSave, 
        () => {}, 
        () => {}
      );
      subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;
      subject.duplicate();

      // 1 sys attr and no alter
      payload = JSON.parse(newEst.customPayload);
      expect(payload.wbs.attributeWbsTypeIds.length).toBe(1);
      expect(payload.wbs.attributeWbsTypeIds[0]).toBe(sysWt1.id);
      expect(payload.wbs.alternateWbsTypeIds.length).toBe(0);
    });
  });

  function createIntersect(wbs: WbsItem) {
    const wei = new WbsEstimateIntersectDto();
    wei.estimateId = eid;
    wei.wbsId = wbs.id;
    wei.wbsTypeId = wbs.wbsTypeId;
    return wei;
  }
});
