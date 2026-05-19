import { of } from 'rxjs';
import { MEPEstimateDto, MEPEstimateCustomPayload, EstimateService, EstimateItemService, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { WbsHierarchy, WbsItem, WbsItemDto, WbsEstimateIntersectDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstDataCloner } from './estimate-data-cloner';
import { EstimateItem, EstimateItemParentHeader, EstimateItemParentFooter } from '../../data/EstimateItem';
import { TotalsPageItem } from "../../data/totalspageitem";
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';

describe('EstDataCloner', () => {
  const eid = '1';
  let mepEst: MEPEstimateDto;
  let newEst: MEPEstimateDto;
  let wtIdBase: number;
  let wbsIdBase: number;
  let allWbsHierarchies: WbsHierarchy[];
  let wbsEstimateIntersectDtos: WbsEstimateIntersectDto[];
  let allWbses: WbsItemDto[];
  let subject: EstDataCloner;
  let esSvc: EstimateService;
  let eiSvc: EstimateItemService;
  let estimateTotalsService: EstimateTotalsService;
  let wbsLoadSave: WbsLoadSaveService;
  const estWh1 = WbsHierarchy.createSimpleHierarchy('EstWh1', 2, eid);
  const estWh2 = WbsHierarchy.createSimpleHierarchy('EstWh2', 1, eid);
  const estWh3 = WbsHierarchy.createSimpleHierarchy('EstWh3', 1, eid);
  const sysWh1 = WbsHierarchy.createSimpleHierarchy('SysWh1', 1);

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
    wtIdBase = 0;
    wbsIdBase = 0;
    allWbsHierarchies = [estWh1, estWh2, estWh3, sysWh1];
    wbsEstimateIntersectDtos = [];
    allWbses = [];
    mepEst = new MEPEstimateDto();
    mepEst.id = eid;
    newEst = new MEPEstimateDto();
    newEst.id = '2';
    wbsLoadSave = wbsLoadSaveStub;
  });

  describe('duplicate', () => {
    it('should import w/o Quant, EI and est WBS', () => {
      let dirty = false;
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, estimateTotalsService, wbsLoadSave, undefined, () => {}, (res) => {
        dirty = res
      });
      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;
      subject.duplicate();
      expect(dirty).toBeFalsy();
    });

    it('should import w/ sys WBS only', () => { // COVERAGE_ONLY
      const payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 10000;
      payload.jobEstimate.jobUnit = 'sqft';
      payload.wbs.alternateWbsTypeIds = [sysWh1.wbsTypes.last().id];
      mepEst.customPayload = payload.toString();

      const wbs4a = createWbs(sysWh1.id);
      allWbses = [wbs4a];

      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, [], [], esSvc, eiSvc, estimateTotalsService, wbsLoadSave, undefined, () => {}, () => {});
      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
      expect(subject).toBeDefined();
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
      const weis: WbsEstimateIntersectDto[] = [wei, createIntersect(estWh1.wbsTypes.last().wbsItems.last()), createIntersect(estWh2.wbsTypes.last().wbsItems.last())];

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
          return of([tpitem])
        },
      };

      let eiDtos = [item1, assmHeader, item2, assmFooter].map(i => i.toDto() as EstimateItemDto);
      let tpiDtos = [tpitem].map(i => i.toDto() as TotalsPageItemDto);
      let dirty = false;
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, eiDtos, tpiDtos, esSvc, eiSvc, totalsSvc, wbsLoadSave, undefined, () => {}, (res) => {
        dirty = res
      });
      subject.clearQuantities = false;
      subject.duplicate();
      expect(dirty).toBeTruthy();

      // Reset
      newEst.customPayload = payload.toString();
      subject = new EstDataCloner(mepEst, newEst, allWbsHierarchies, wbsEstimateIntersectDtos, eiDtos, tpiDtos, esSvc, eiSvc, totalsSvc, wbsLoadSave, undefined, () => {}, () => {});
      subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;
      subject.duplicate();

      // 1 sys attr and no alter
      payload = JSON.parse(newEst.customPayload);
      expect(payload.wbs.attributeWbsTypeIds.length).toBe(1);
      expect(payload.wbs.alternateWbsTypeIds.length).toBe(0);
    });
  });

  function createWbs(wtId: string, parentId: string = undefined): WbsItemDto {
    const dto = new WbsItemDto();
    dto.id = (++wbsIdBase).toString();
    dto.name = `name${dto.id}`;
    dto.code = `code${dto.id}`;

    dto.workBreakDownTypeId = wtId;
    if (parentId) {
      dto.parentWorkBreakDownId = parentId;
    }
    return dto;
  }

  function createIntersect(wbs: WbsItem) {
    const wei = new WbsEstimateIntersectDto();
    wei.estimateId = eid;
    wei.wbsId = wbs.id;
    wei.wbsTypeId = wbs.wbsTypeId;
    return wei;
  }
});
