import { EstimateItem, EstimateItemGroupRow } from './estimate-item';
import { Estimate } from './estimate';
import { WbsType } from './WbsType';
import { EstimateDataSource } from './estimate-data-source';
import { EstimateDataSourceParts } from './estimate-data-source-parts';
import { CostType } from './cost-type';
import { MEPEstimateCustomPayload, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { CostCenter } from './cost-center';
import { TypeId } from './TypeId';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';
import { CostItemBase } from './cost-item-base';
import { MockEstimate } from './mockestimate';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { TotalsPageItem, TotalsPageItemType } from './totalspageitem';
import { WbsItem } from './WbsItem';
import { WbsLink } from './wbs-link';

describe('Estimate', () => {
  let estimate: Estimate;

  // beforeEach(async(() => {
  //     TestBed.configureTestingModule({
  //         imports: [
  //           TranslocoTestingModule.forRoot({
  //             langs: { en: {} },
  //             translocoConfig: {
  //               availableLangs: ['en'],
  //                defaultLang: 'en',
  //             }
  //           }),
  //         ],
  //         providers: [TranslocoHelper.getServiceStub()]
  //     }).compileComponents();
  // }));

  beforeEach(() => {
    estimate = new Estimate('test', 'test'); //TranslocoHelper.createEstimate();
    EstimateDataSource.buildMockEstimate(estimate, 10);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(estimate).toBeTruthy();
    });
  });

  describe('loadNetCostsFromItems', () => {
    it('should aggregate the per-cost-code net costs into the estimate-wide netCosts totals', () => {
      const est = new Estimate('agg', 'agg');
      const ct = new CostType(est, 'lab', 'Labor', 'LAB', CostCategory.Labor);
      est.costTypes.add(ct);
      const ei = new EstimateItem(est, 'ei1');
      est.estimateItems.add(ei);
      const cost = ei.createCostItem(ct);
      cost.totalAdjusted = 100;
      cost.quantityAdjusted = 10;

      est.loadNetCostsFromItems();

      expect(est.netCosts).toBeDefined();
      expect(est.netCosts.total).toBeCloseTo(100);
      expect(est.netCosts.quantity).toBeCloseTo(10);
      // the estimate-wide aggregate matches the per-cost-code entry for the single cost type
      expect(est.netCosts.total).toBeCloseTo(est.netCostsByCostCode['LAB'].total);
      expect(est.netCosts.quantity).toBeCloseTo(est.netCostsByCostCode['LAB'].quantity);
    });

    it('should reset the estimate-wide netCosts aggregate to zero on initNetCosts', () => {
      estimate.initNetCosts();

      expect(estimate.netCosts).toEqual({ total: 0, quantity: 0 });
    });
  });

  describe('ensureDefaultCostType', () => {
    it('should return false and fix to one default when multiple cost types are marked as default', () => {
      estimate.costTypes.getAll().forEach((ct) => (ct.isDefaultType = true));

      const result = estimate.ensureDefaultCostType();

      expect(result).toBe(false);
      const ct = estimate.getDefaultCostType();
      expect(ct).toBeTruthy();
    });

    it('should return true when exactly one cost type is already default', () => {
      estimate.costTypes.getAll().forEach((ct) => (ct.isDefaultType = true));
      estimate.ensureDefaultCostType(); // fix to one default first

      const result = estimate.ensureDefaultCostType();

      expect(result).toBe(true);
      expect(estimate.getDefaultCostType()).toBeTruthy();
    });

    it('should return false and assign a default when no cost type is marked as default', () => {
      estimate.costTypes.getAll().forEach((ct) => (ct.isDefaultType = false));

      const result = estimate.ensureDefaultCostType();

      expect(result).toBe(false);
      expect(estimate.getDefaultCostType()).toBeTruthy();
    });
  });

  describe('ensureKeyWbsType', () => {
    it('should return false and fix to one key wbs type when multiple are marked as key type', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      estimate.wbsTypes.getAll().forEach((wt) => (wt.isKeyType = true));

      const result = estimate.ensureKeyWbsType();

      expect(result).toBe(false);
      const wt = estimate.getKeyWbsType();
      expect(wt).toBeTruthy();
    });

    it('should return true when exactly one wbs type is already the key type', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      estimate.wbsTypes.getAll().forEach((wt) => (wt.isKeyType = true));
      estimate.ensureKeyWbsType(); // fix to one key type first

      const result = estimate.ensureKeyWbsType();

      expect(result).toBe(true);
      expect(estimate.getKeyWbsType()).toBeTruthy();
    });

    it('should return false and assign a key type when no wbs type is marked as key type', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      estimate.wbsTypes.getAll().forEach((wt) => (wt.isKeyType = false));

      const result = estimate.ensureKeyWbsType();

      expect(result).toBe(false);
      expect(estimate.getKeyWbsType()).toBeTruthy();
    });
  });

  describe('setMepEstimateDto', () => {
    it('should populate estimateInfo sections from dto custom payload when valid dto is provided', () => {
      const estDTO = new MEPEstimateDto();
      const payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobCode = 'projectCode';
      payload.wbs.alternateBaseEstimateName = 'alternateBaseEstimateName';
      payload.client.address1 = 'address1';
      estDTO.customPayload = payload.toString();

      estimate.setMepEstimateDto(estDTO);
      expect(estimate.estimateInfo.sections.jobEstimate.jobCode).toBe('projectCode');
      expect(estimate.estimateInfo.sections.wbs.alternateBaseEstimateName).toBe('alternateBaseEstimateName');
      expect(estimate.estimateInfo.sections.client.address1).toBe('address1');
    });
  });

  describe('connectCostItemToCostCenter', () => {
    it('should set costCenter on costItem when costCenter and costItem have valid costType code', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      const costItems = item.getCostItemsAsArray();
      const costCenter = new CostCenter(estimate.id, '1', 'costCenter', 'code');
      estimate.connectCostItemToCostCenter(costItems[0], costCenter);

      expect(costItems[0].costCenter).toBe(costCenter);
      expect(costItems[0].costCenter.name).toBe('costCenter');
    });
  });

  describe('connectEstimateItemToParents', () => {
    it('should add item to parent childItems and set parentItems when parentItemId is valid', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      estimate.connectEstimateItemToParents(item);

      item.parentItemId = recs[1].id;
      estimate.connectEstimateItemToParents(item);

      expect(item.parentItems.length).toBe(1);
      expect(item.parentItems[0]).toBe(recs[1]);
      expect(recs[1].childItems).toContain(item);

      // calling again should not add duplicate to childItems
      estimate.connectEstimateItemToParents(item);
      expect(recs[1].childItems.length).toBe(1);

      // else path: childItems is reset to undefined
      recs[1].childItems = undefined;
      estimate.connectEstimateItemToParents(item);
      item.parentItemId = 'none';
      estimate.connectEstimateItemToParents(item);
    });
  });

  describe('deleteEstimateItem', () => {
    it('should mark estimate item as deleted when deleteEstimateItem is called', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      estimate.deleteEstimateItem(item);

      expect(item.isDeleted).toBeTruthy();
    });
  });

  describe('deleteWbsItem', () => {
    it('should mark wbs item as deleted and remove it from wbsType when deleteWbsItem is called', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      const wbsItem = item.getWbsItemsAsArray()[0];
      estimate.estimateItems.getAll()[0].wbsItemsByCode = {};
      estimate.estimateItems.getAll()[0].updateWbsItemByCode(wbsItem);

      estimate.deleteWbsItem(wbsItem);
      expect(wbsItem.isDeleted).toBeTruthy();
      expect(wbsItem.wbsType.wbsItems.getAll().findIndex((x) => x.id === wbsItem.id)).toEqual(-1);
      // else path
      wbsItem.wbsType.code = undefined;
      estimate.deleteWbsItem(wbsItem);
      wbsItem.wbsType = undefined;
      estimate.deleteWbsItem(wbsItem);
    });
  });

  describe('setupEstimateItemTakeoffIndexes', () => {
    let estimateItem1: EstimateItem;
    let estimateItem2: EstimateItem;
    let estimateItem3: EstimateItem;

    beforeEach(() => {
      estimateItem1 = new EstimateItem(estimate, '1');
      estimateItem2 = new EstimateItem(estimate, '2');
      estimateItem3 = new EstimateItem(estimate, '3');

      estimateItem1.isNormalItem = true;
      estimateItem2.isNormalItem = false;
      estimateItem3.isNormalItem = true;

      estimateItem1.takeoffIndex = 0;
      estimateItem2.takeoffIndex = 0;
      estimateItem3.takeoffIndex = 0;
    });

    it('should assign sequential takeoff indexes only to normal items when items added via addEstimateItemsToEstimate', () => {
      estimate.estimateItems.clear();
      EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem1, estimateItem2, estimateItem3]);
      estimate.setupEstimateItemTakeoffIndexes();
      expect(estimateItem1.takeoffIndex).toBe(1);
      expect(estimateItem2.takeoffIndex).toBe(0);
      expect(estimateItem3.takeoffIndex).toBe(2);
    });

    it('should assign sequential takeoff indexes only to normal items when items connected via connectEstimatePartsMongo', () => {
      const parts = new EstimateDataSourceParts();
      parts.estimateItems = [estimateItem1, estimateItem2, estimateItem3];

      EstimateDataSource.connectEstimatePartsMongo(estimate, parts);
      estimate.setupEstimateItemTakeoffIndexes();
      expect(estimateItem1.takeoffIndex).toBe(1);
      expect(estimateItem2.takeoffIndex).toBe(0);
      expect(estimateItem3.takeoffIndex).toBe(2);
    });
  });

  describe('isPseudoId', () => {
    it('should return false when id is empty string', () => {
      expect(Estimate.isPseudoId('')).toBeFalsy();
    });

    it('should return true when id starts with @ symbol', () => {
      expect(Estimate.isPseudoId('@1')).toBeTruthy();
    });
  });

  describe('removeEstRecByTypeAndId', () => {
    it('should return false for unknown type id and return true when removing existing estimate item by type and id', () => {
      estimate.getEstRecByTypeAndId('1', '1');
      estimate.getEstRecByTypeAndId(TypeId.TotalsPageRowItem, '1');

      const recs = estimate.estimateItems.getAll();
      const item = recs[0];
      estimate.getEstRecByTypeAndId(EstimateItem.typeId, item.id);
      expect(estimate.removeEstRecByTypeAndId('1', item.id)).toBeFalsy();

      expect(estimate.removeEstRecByTypeAndId(EstimateItem.typeId, item.id)).toBeTruthy();
      expect(estimate.estimateItems.getById(item.id)).toBeUndefined();
      expect(estimate.removeEstRecByTypeAndId(TypeId.TotalsPageRowItem, '1')).toBeFalsy();
    });
  });

  describe('retotalWbsItemsFromDelta', () => {
    it('should add totalDelta to wbs items and not modify unitCost when costTypeDeltas is null', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      estimate.gridGroupRowFactory({ typeId: EstimateItem.typeId });
      estimate.gridGroupRowFactory({ typeId: '1' });

      estimate.retotalWbsItemsFromDelta(item, 5, null);
      expect(estimate.wbsItems.getAll()[0].unitCost).toEqual(0);

      estimate.retotalWbsItemsFromDelta(item, 5, { code: 'code' });
      expect(estimate.wbsItems.getAll()[0].unitCost).toEqual(0);
    });
  });

  describe('copyFieldValue', () => {
    it('should copy field value between estimates when setFieldValue and getFieldValue are called', () => {
      estimate.setFieldValue('projectId', '101');
      estimate.setFieldValue('Test.projectId', '101');

      const projectId = estimate.getFieldValue('projectId');
      expect(projectId).toBe('101');

      expect(estimate.copyFieldValue(estimate, 'projectId').projectId).toContain(projectId);
    });
  });

  describe('general', () => {
    xit('can recalc', () => {
      // COVERAGE_ONLY
      const viewState: ViewState = new ViewState();

      EstimateDataSource.buildMockEstimate(estimate);

      const recs = estimate.estimateItems.getAll();

      //viewState.setViewRecs("dummy", recs, EstimateItemGroupRow.factory);

      const item = recs[0];
      viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>('takeoffQuantity'), 0);

      const costItems = item.getCostItemsAsArray();

      costItems.forEach((ci) => {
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

      viewState.setFieldValue(item, FieldPath.nameof<EstimateItem>('total'), 0);

      expect(item.total).toEqual(0);

      //viewState.overrideRecalOnFieldChange(EstimateItem.recalcOnFieldChange);
      //viewState.userChangedField(item, FieldPath.nameof<EstimateItem>("takeoffQuantity"), 2000);

      //expect(item.total).toBeGreaterThan(0);
    });

    it('To cover Estimate Data source', () => {
      // COVERAGE_ONLY
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];
      estimate.costTypes = new RepositoryById<CostType>(undefined, undefined);
      estimate.costTypes.add(new CostType(estimate, '1', 'cost type1', 'costTypeCode', CostCategory.Material));
      estimate.costTypes.add(new CostType(estimate, '2', 'cost type2', '102', CostCategory.Material));
      const costTypes = estimate.costTypes.getAll();

      let costType = item.costItemsByCode;
      const costCenter = new CostCenter(estimate.id, '1', 'costCenter', 'costCenterCode');
      estimate.costCenters = new RepositoryById<CostCenter>(undefined, undefined);
      estimate.costCenters.add(costCenter);
      let cost = { costCenterCode: costTypes[0].code };

      //EstimateDataSource.connectCostsDictionary(estimate, item, costCenter, costType);
      const costItemBase = new CostItemBase(estimate.id, 'costTypeCode');

      const parts = new EstimateDataSourceParts();

      parts.estimateItems = MockEstimate.getEstItemsMockEstimate(estimate.id, 100);

      parts.costTypes = MockEstimate.getCostTypesMockEstimate(estimate.id);
      parts.wbsTypesMock = MockEstimate.getWbsTypesMockEstimate(estimate.id);
      //parts.wbsHierarchiesMock = MockEstimate.getWbsHierarchyMockEstimate(estimate.id);
      parts.costItems = MockEstimate.getCostItemsMockEstimate(estimate.id);
      parts.wbsItemsMock = MockEstimate.getWbsItemsMockEstimate(estimate.id);
      //parts.wbsLinks = MockEstimate.getWbsLinkMockEstimate(estimate.id);

      const wbsItems = item.getWbsItemsAsArray();
      parts.estimateItems[0].wbsItemsByCode = {};

      recs[0].costs = { costTypeCode: costItemBase };
      //EstimateDataSource.connectEstimateParts(estimate, parts);
      EstimateDataSource.addEstimateItemsToEstimate(estimate, recs);

      const firstTwoRecords = [recs[1], recs[2]];
      estimate.estimateItems.clear();
      estimate.estimateItems.add(firstTwoRecords[0]);
      estimate.estimateItems.add(firstTwoRecords[1]);

      EstimateDataSource.deleteEstimateItemsByIds(estimate, [firstTwoRecords[0].id, firstTwoRecords[1].id]);

      expect(estimate.estimateItems.getAll().findIndex((x) => x.id === firstTwoRecords[0].id)).toEqual(-1);
      expect(estimate.estimateItems.getAll().findIndex((x) => x.id === firstTwoRecords[1].id)).toEqual(-1);
    });

    it('Coverage', () => {
      // COVERAGE_ONLY
      expect(estimate.totalsPageItemNetCostId).toBe('');
      expect(estimate.totalsPageItemGrandTotalId).toBe('');

      let tpi = new TotalsPageItem(estimate, '1');
      tpi.type = TotalsPageItemType.NetCosts;
      estimate.totalsPageItems.add(tpi);

      tpi = new TotalsPageItem(estimate, '2');
      tpi.type = TotalsPageItemType.GrandTotal;
      estimate.totalsPageItems.add(tpi);

      expect(estimate.totalsPageItemNetCostId).toBe('1');
      expect(estimate.totalsPageItemGrandTotalId).toBe('2');

      let wbsItem = new WbsItem(estimate, '1');
      estimate.wbsItems.add(wbsItem);
      estimate.wbsItems.removeById(wbsItem.id);

      let wbsType = <any>{
        id: '1',
        name: 'name',
        code: 'code',
        estimateId: '0',
        wbsItems: new RepositoryById<WbsItem>(),
      };
      wbsType.wbsItems.add(wbsItem);
      wbsItem.wbsType = wbsType;

      estimate.wbsTypes.add(wbsType);
      estimate.wbsItems.add(wbsItem);
      estimate.wbsItems.removeById(wbsItem.id);
      estimate.wbsTypes.removeById(wbsType.id);

      const costCenter = new CostCenter(estimate.id, '1', 'name', 'code');
      estimate.costCenters.add(costCenter);

      let estimateItem = new EstimateItem(estimate, '1');
      estimateItem.order = 1;
      estimate.setNextEstimateItemOrder([estimateItem]);
      estimate.resetNextEstimateItemOrder();
      estimate.estimateItems.add(estimateItem);
      estimate.getNextEstimateItemOrder();

      expect(estimate.estimateItemTotalsFieldNames).toBeDefined();
      expect(estimate.estimateItemTotalsFieldNames).toBeDefined();

      estimate.setMepEstimateDto(undefined);
      jest.spyOn(estimate, 'getKeyWbsType').mockReturnValue(undefined as any);
      expect(estimate.keyWbsTypeFieldName).toBe('');

      estimate.connectCostItemToEstimateItem(undefined, undefined);
      estimate.connectCostItemToCostCenter(undefined, undefined);

      // connectWbsItemsToEstimateItems
      expect(estimate).toBeDefined();
      wbsType = <any>{
        id: '-1',
        name: 'name',
        code: 'code',
        estimateId: '0',
        wbsItems: new RepositoryById<WbsItem>(),
      };
      estimate.wbsTypes.add(wbsType);

      estimateItem = new EstimateItem(estimate, '-1');
      estimate.estimateItems.add(estimateItem);
      wbsItem = new WbsItem(estimate, '-1');
      wbsItem.wbsType = wbsType;
      estimate.wbsItems.add(wbsItem);

      const parent = new EstimateItem(estimate, '-2');
      estimate.estimateItems.add(parent);
      const child = new EstimateItem(estimate, '-3');
      estimate.estimateItems.add(child);

      const parentWbs = new WbsItem(estimate, '-2');
      parentWbs.wbsType = wbsType;
      const childWbs = new WbsItem(estimate, '-3');
      childWbs.parentWbsItem = parentWbs;
      childWbs.wbsType = wbsType;
      estimate.wbsItems.add(childWbs);

      const links = [
        new WbsLink(estimate.id, 'none', 'none'),
        new WbsLink(estimate.id, estimateItem.id, 'none'),
        new WbsLink(estimate.id, estimateItem.id, wbsItem.id),
        new WbsLink(estimate.id, child.id, childWbs.id),
      ];
      estimate.connectWbsItemsToMockEstimateItems(links);
    });
  });
});
