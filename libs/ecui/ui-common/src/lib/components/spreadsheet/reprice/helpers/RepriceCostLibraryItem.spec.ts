import { TestBed, waitForAsync } from '@angular/core/testing';
import { NotifyCollectionChangedEventArgs } from '@grapecity/wijmo';
import {
  Cost,
  CostDto,
  CostLibraryDto,
  CostLibraryItemService,
  CostTypeFlags,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType as CostTypeVM, CostTypeDto, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostLibrariesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { CostItem, Estimate, EstimateItem, WbsHierarchy, WbsType } from '@hcworkspace/ecui/estimates/feature';
import { WbsItem } from 'libs/ecui/twineui/estimates/feature/src/lib/data/WbsItem';
import { of } from 'rxjs';
import { RepriceCostLibraryItem } from './RepriceCostLibraryItem';
import { RepriceDetails } from './RepriceEstimateItem';

describe('RepriceCostLibraryItem', () => {
  let subject: RepriceCostLibraryItem;
  const result = {};
  const costTypes: CostTypeDto[] = [];
  let costType = new CostTypeDto();
  costType.id = 'CTID';
  costType.code = 'CODE';
  costType.name = 'NAME';
  costType.quantityAdjustmentMethod = 1;
  costType.conversionFlags = CostTypeFlags.ConversionZeroIsOne;
  costTypes.push(costType);
  const results: ItemDto[] = [];
  let item = new ItemDto();
  item.id = 'CLItemId';
  item.costs = { 'Labor@East': new CostDto() };
  item.costs['Labor@East'].costCenterId = 'CostcenterID';
  item.costs['Labor@East'].conversion = 8;
  item.costs['Labor@East'].quantityAdjustment = 1;
  item.libraryId = 'LibraryId';
  results.push(item);
  beforeEach(
    waitForAsync(() => {
      const costLibraryItemServiceStub = <any>{
        updateItemsByIds() {
          return of(result);
        },
        getItemsByIds() {
          return of(results);
        },
      };
      const costTypesServiceStub = <any>{
        getAllCostTypes() {
          return of(costTypes);
        },
      };
      const costLibrariesFacadeStub = <any>{
        get allCostlibraries$() {
          return of([]);
        },
        get loadError$() {
          return of("")
        },
        updateCostLibrary: () => {},
        deleteCostLibrary: () => {},
        loadAll() {},
        costLibrariesWithCostCenters: () => {}
      };

      TestBed.configureTestingModule({
        providers: [
          { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
          { provide: CosttypeService, useFactory: () => costTypesServiceStub },
          { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        ],
      }).compileComponents();
    })
  );
  it('repriceCostLibraryItem', () => {
    const ctMat = new CostTypeDto();
    ctMat.name = 'Labor';
    ctMat.code = 'Labor';
    ctMat.id = '1';
    ctMat.quantityAdjustmentMethod = 1;
    ctMat.conversionFlags = 1;
    const costTypes: CostTypeDto[] = [];
    costTypes.push(ctMat);
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let data = new RepriceDetails();
    data.originalCLId = 'OriginalCLID';
    data.libraryId = 'OriginalCLID';
    data.estimateItems = estimateItems;
    data.fieldNames = [
      'costItemsByCode.Labor.conversionByUnit',
      'costItemsByCode.Labor.rate',
      'wbsItemsByCode',
      'takeoffunit',
    ];
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results));

    const ctSvc = TestBed.inject(CosttypeService);
    const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes));
    subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade);
    subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
    subject.repriceCostLibraryItem(data).subscribe((result) => {
      subject.itemsToUpdate = result.itemsToUpdate;
      expect(getItemByIds).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
      expect(subject.itemsToUpdate).toBeDefined();
    });
    expect(subject.itemRepriced).toBeTruthy();
  });

  xit('repriceCostLibraryItem with CL Item Cost', () => {
    const ctMat = new CostTypeDto();
    ctMat.name = 'Labor';
    ctMat.code = 'Labor';
    ctMat.id = '1';
    ctMat.conversionFlags = CostTypeFlags.ConversionZeroIsOne;
    ctMat.quantityAdjustmentMethod = 1;
    const costTypes: CostTypeDto[] = [];
    costTypes.push(ctMat);
    let costItem = new CostItem('EstimateID', 'CostId');
    costItem.code = 'Labor';
    costItem.conversion = 5;
    costItem.costCenterId = 'CostcenterID';
    costItem.quantityAdjustmentMethod = 1;

    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    estimateItem.costItemsByCode['Labor'] = costItem;
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let data = new RepriceDetails();
    data.originalCLId = 'OriginalCLID';
    data.libraryId = 'OriginalCLID';
    data.estimateItems = estimateItems;
    data.fieldNames = [
      'costItemsByCode.Labor.conversionByUnit',
      'costItemsByCode.Labor.rate',
      'wbsItemsByCode',
      'takeoffunit',
    ];
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results));
    const updateItemsByIds = spyOn(clItemSvc, 'updateItemsByIds').and.returnValue(of([]));
    const ctSvc = TestBed.inject(CosttypeService);
    const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes));
    subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade);
    subject.costCenterId = 'CostcenterID';
    subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
    subject.repriceCostLibraryItem(data).subscribe((result) => {
      subject.itemsToUpdate = result;
      expect(getItemByIds).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
      expect(subject.itemsToUpdate).toBeDefined();
    });
  });

  it('repriceCostLibraryItem with WBS', () => {
    const ctMat = new CostTypeDto();
    ctMat.name = 'Labor';
    ctMat.code = 'Labor';
    ctMat.id = '1';
    ctMat.conversionFlags = CostTypeFlags.ConversionZeroIsOne;
    ctMat.quantityAdjustmentMethod = 1;
    const costTypes: CostTypeDto[] = [];
    costTypes.push(ctMat);
    let costItem = new CostItem('EstimateID', 'CostId');
    costItem.code = 'Labor';
    costItem.conversion = 5;
    costItem.costCenterId = 'CostcenterID';
    costItem.quantityAdjustmentMethod = 1;

    const estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    estimateItem.costItemsByCode['Labor'] = costItem;
    const wbsType = new WbsType(estimateItem.id, 'id', 'BNi', 'BNi');
    wbsType.wbsHierarchyId = '1';
    estimateItem.estimate.wbsTypes.add(wbsType);
    estimateItem.wbsItemsByCode= {'BNi': new WbsItem(estimateItem.id, 'id', 'BNi', 'BNi')};

    const estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    const data = new RepriceDetails();
    data.originalCLId = 'OriginalCLID';
    data.libraryId = 'OriginalCLID';
    data.estimateItems = estimateItems;
    data.fieldNames = [
      'costItemsByCode.Labor.conversionByUnit',
      'costItemsByCode.Labor.rate',
      'wbsItemsByCode.Minor_Section#BNi',
      'takeoffunit',
    ];
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    const costLibraries = [
      {
        id: '1@3',
        isOnline: true,
        name: 'CL 2',
        isDefault: true,
        workBreakdownTypeIds: ['1', '2']
      } as CostLibraryDto,
      { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto
    ];
    spyOnProperty(costLibraryFacade, 'allCostlibraries$').and.returnValue(of([costLibraries]));
    const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results));
    const updateItemsByIds = spyOn(clItemSvc, 'updateItemsByIds').and.returnValue(of([]));
    const ctSvc = TestBed.inject(CosttypeService);
    const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes));
    subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade);
    subject.costCenterId = 'CostcenterID';
    subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
    subject.repriceCostLibraryItem(data).subscribe((result) => {
      subject.itemsToUpdate = result;
      expect(getItemByIds).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
      expect(subject.itemsToUpdate).toBeDefined();
    });
  });
});
