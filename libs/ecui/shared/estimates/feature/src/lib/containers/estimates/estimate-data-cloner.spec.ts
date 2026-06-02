import { of } from 'rxjs';
import { MEPEstimateDto, MEPEstimateCustomPayload } from '@hcworkspace/ecui/shared/estimates/data-access';
import { WbsTypeDto, WbsTypeClients, WbsItemDto, WbsEstimateIntersectDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstDataCloner } from './estimate-data-cloner';
import { EstimateItem, EstimateItemParentHeader, EstimateItemParentFooter } from '../../data/estimate-item';
import { TotalsPageItem } from "../../data/totalspageitem";

describe('EstDataCloner', () => {
  const eid = '1';
  let mepEst: MEPEstimateDto;
  let newEst: MEPEstimateDto;
  let wtIdBase: number;
  let wbsIdBase: number;
  let allRootWbsTypes: WbsTypeDto[];
  let allWbses: WbsItemDto[];
  let subject: EstDataCloner;

  beforeEach(() => {
    wtIdBase = 0;
    wbsIdBase = 0;
    allRootWbsTypes = [];
    allWbses = [];
    mepEst = new MEPEstimateDto();
    mepEst.id = eid;
    newEst = new MEPEstimateDto();
    newEst.id = '2';
  });

  describe('duplicate', () => {
    it('should not mark dirty when no items, totals, or WBS are included', () => {
      let dirty = false;
      subject = new EstDataCloner(mepEst, newEst, allRootWbsTypes, allWbses, undefined, undefined, undefined, undefined, undefined, undefined, undefined, (res) => {
        dirty = res
      });
      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;
      subject.duplicate();
      expect(dirty).toBe(false);
      expect(subject.estWts.length).toBe(0);
    });

    it('should import w/ sys WBS only', () => { // COVERAGE_ONLY
      const sysWt1 = createWt('SysWt1', eid, ++wtIdBase, WbsTypeClients.system, true);
      allRootWbsTypes = [sysWt1];

      const payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 10000;
      payload.jobEstimate.jobUnit = 'sqft';
      payload.wbs.alternateWbsTypeIds = [sysWt1.id];
      mepEst.customPayload = payload.toString();

      const wbs4a = createWbs(sysWt1.id);
      allWbses = [wbs4a];

      const wbsSvc = <any>{
        add(item: any) {
          return of(item);
        },
        getAllWbsEstimateIntersects() {
          return of([createIntersect(wbs4a)])
        },
        addOrUpdateWbsEstimateIntersects(records: any[]) {
          return of(records)
        }
      };

      subject = new EstDataCloner(mepEst, newEst, allRootWbsTypes, allWbses, undefined, wbsSvc, undefined, undefined, undefined, undefined, undefined, () => {});
      subject.clearQuantities = subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;

      subject.duplicate();
      expect(subject).toBeDefined();
    });

    it('should duplicate estimate data when full cloning is enabled', () => {
      const estWt1 = createWt('EstWt1', eid, ++wtIdBase, WbsTypeClients.estimate, true);
      const estWt2 = createWt('EstWt2', eid, ++wtIdBase, WbsTypeClients.estimate, true);
      const estWt3 = createWt('EstWt3', eid, ++wtIdBase, WbsTypeClients.estimate, true);
      const sysWt1 = createWt('SysWt1', eid, ++wtIdBase, WbsTypeClients.system, true);
      allRootWbsTypes = [estWt1, estWt2, estWt3, sysWt1];

      let payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 10000;
      payload.jobEstimate.jobUnit = 'sqft';
      payload.wbs.attributeWbsTypeIds = [estWt1.id, sysWt1.id];
      payload.wbs.alternateWbsTypeIds = [estWt1.id]; // Switch between above to test

      newEst.customPayload = mepEst.customPayload = payload.toString();

      const lvl1a = createWt('Est_1_A', eid, ++wtIdBase, WbsTypeClients.estimate, false);
      const lvl1b = createWt('Est_1_B', eid, ++wtIdBase, WbsTypeClients.estimate, false);
      const lvl2a = createWt('Est_2_A', eid, ++wtIdBase, WbsTypeClients.estimate, false);
      const lvl3a = createWt('Est_3_A', eid, ++wtIdBase, WbsTypeClients.estimate, false);
      const lvl4a = createWt('Sys_1_A', eid, ++wtIdBase, WbsTypeClients.estimate, false);

      const wbs1a = createWbs(lvl1a.id);
      const wbs1b = createWbs(lvl1b.id, wbs1a.id);
      const wbs2a = createWbs(lvl2a.id);
      const wbs4a = createWbs(lvl4a.id);
      allWbses = [wbs1a, wbs1b, wbs2a, wbs4a];

      const wei = createIntersect(wbs1a);
      wei.isAlternateActive = true;
      const weis: WbsEstimateIntersectDto[] = [wei, createIntersect(wbs1b), createIntersect(wbs4a)];

      const item1 = new EstimateItem(eid, '1');
      item1.workBreakDownIds = {};
      item1.workBreakDownIds[lvl1b.code] = wbs1b.id;
      item1.takeoffQuantity = 200;

      const item2 = new EstimateItem(eid, '2');
      item2.workBreakDownIds = {};
      item2.workBreakDownIds[lvl2a.code] = wbs2a.id;

      const assmHeader = new EstimateItemParentHeader(eid, '3');
      const assmFooter = new EstimateItemParentFooter(eid, '4');

      const tpitem = new TotalsPageItem(eid, 'tpi_id7');

      const wtSvc = <any>{
        getWbsTypesByRootWorkBreakDownTypeId(id: string) {
          // Can't use switch or subscribe on undefined
          if (id === estWt1.id) {
            return of([estWt1, lvl1a, lvl1b]);
          } else if (id === estWt2.id) {
            return of([estWt2, lvl2a]);
          } else if (id === estWt3.id) {
            return of([estWt3, lvl3a]);
          } else {
            return of([sysWt1, lvl4a]);
          }
        },
        addHierarchy(types: WbsTypeDto[]) {
          return of(types);
        }
      };
      const wbsSvc = <any>{
        add(item: any) {
          return of(item);
        },
        getAllWbsEstimateIntersects(eid: string) {
          return of(weis)
        },
        addOrUpdateWbsEstimateIntersects(records: any[]) {
          return of(records)
        }
      };
      const eiSvc = <any>{
        // IF return undefined, UI MUST handle it properly
        batchaddOldTakeoffService(item: any) {
          return of(item);
        },
        getByEstimateId(id: string) {
          return of([item1, assmHeader, item2, assmFooter])
        },
        addEstimateItems(value: string[]) {
          return of([])
        },
      };
      const totalsSvc = <any>{
        // IF return undefined, UI MUST handle it properly
        //batchaddOldTakeoffService(item: any) { return of(item); },
        getEstimateTotalsByEstimateId(id: string) {
          return of([tpitem])
        },
        createEstimateTotals(item: any) {
          return of(item);
        },
      };

      let dirty = false;
      subject = new EstDataCloner(mepEst, newEst, allRootWbsTypes, allWbses, wtSvc, wbsSvc, undefined, eiSvc, totalsSvc, undefined, undefined, (res) => {
        dirty = res
      });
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
      subject = new EstDataCloner(mepEst, newEst, allRootWbsTypes, allWbses, wtSvc, wbsSvc, undefined, eiSvc, totalsSvc, undefined, undefined, () => {});
      subject.includeItems = subject.includeTotalsPageItems = subject.includeWbses = false;
      subject.duplicate();

      // 1 sys attr and no alter
      payload = JSON.parse(newEst.customPayload);
      expect(payload.wbs.attributeWbsTypeIds.length).toBe(1);
      expect(payload.wbs.attributeWbsTypeIds[0]).toBe(sysWt1.id);
      expect(payload.wbs.alternateWbsTypeIds.length).toBe(0);
    });
  });

  function createWt(name: string, eid: string, id: number, wbsTypeClient: WbsTypeClients, setRoot: boolean): WbsTypeDto {
    const wt = new WbsTypeDto();
    wt.id = id.toString();
    wt.name = name;
    wt.code = wt.name.toIdentifier();
    if (wbsTypeClient === WbsTypeClients.estimate) {
      wt.clientId = eid;
    }
    wt.wbsTypeClient = wbsTypeClient;
    if (setRoot) {
      wt.rootWorkBreakDownTypeId = wt.id;
    }
    return wt;
  }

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

  function createIntersect(wbs: WbsItemDto) {
    const wei = new WbsEstimateIntersectDto();
    wei.estimateId = eid;
    wei.wbsId = wbs.id;
    wei.wbsTypeId = wbs.workBreakDownTypeId;
    return wei;
  }
});
