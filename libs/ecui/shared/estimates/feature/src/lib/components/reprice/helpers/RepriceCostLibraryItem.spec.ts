import { TestBed } from '@angular/core/testing';
import {
  CostCenterDto,
  CostDto,
  CostLibraryDto,
  CostLibraryItemService,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeFlags } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostType as CostTypeVM, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostItem, Estimate, EstimateItem, WbsType } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { of } from 'rxjs';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { SelectDialogComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { selectionInfo } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { RepriceCostLibraryItem } from './RepriceCostLibraryItem';
import { RepriceDetails } from './RepriceEstimateItem';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

describe('RepriceCostLibraryItem', () => {
  let subject: RepriceCostLibraryItem;
  let translation;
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
    async() => {
      const costLibraryItemServiceStub = <any>{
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

      await TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
        ],
        providers: [
          { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
          { provide: CosttypeService, useFactory: () => costTypesServiceStub },
          { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        ],
      }).compileComponents();
    });

  beforeEach(() => {
    translation = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translation, 'translate');
    translationSpy.and.returnValue("");
  });

  describe('repriceCostLibraryItem', () => {
    it('repriceCostLibraryItem', () => {
      const costLibraries = [
        {
          id: 'LibraryID1@3',
          isOnline: true,
          name: 'CL 2',
          isDefault: true,
          workBreakdownTypeIds: ['1', '2']
        } as CostLibraryDto,
        { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto
      ];
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = 1;
      const costTypes: CostTypeDto[] = [];
      costTypes.push(ctMat);
      const costItem = new CostItem('','');
      costItem.costCenterId = 'CostCenterId';

      const estimateItem = new EstimateItem(new Estimate('', ''), '1');
      estimateItem.costLibraryItemId = 'CLItemId1';
      estimateItem.costLibraryId = 'LibraryID1';
      estimateItem.costItemsByCode = {'labor': costItem}

      const estimateItems: EstimateItem[] = [];
      estimateItems.push(estimateItem);
      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = 'OriginalCLID';
      data.costCenterId = 'CostCenterId';
      data.estimateItems = estimateItems;
      data.fieldNames = [
        'costItemsByCode.Labor.conversionByUnit',
        'costItemsByCode.Labor.rate',
        'wbsItemsByCode',
        'takeoffunit',
      ];
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
      spyOnProperty(costLibraryFacade, 'allCostlibraries$').and.returnValue(of([costLibraries]) as any);
      const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);

      const ctSvc = TestBed.inject(CosttypeService);
      const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes) as any);
      const adapter = new ModalAdapter('tableModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);

      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [adapter], translocoService);
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.repriceCostLibraryItem(data);
      subject.getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalled();
        expect(subject.itemsToUpdate).toBeDefined();
      });
      expect(subject.itemRepriced).toBeFalsy();
      expect(subject.deletedItemColumnHeadersLogic.rows[0].costLibrary).toBe(translocoService.translate<string>("estimates.estimate.deletedItemPopup.deletedLibraryMessage"));
    });

    it('repriceCostLibraryItem with CL Item Cost', () => {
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
      const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);
      const ctSvc = TestBed.inject(CosttypeService);
      const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes) as any);
      const adapter = new ModalAdapter('costCenterModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [adapter], translation);
      adapter.confirmClicked(new selectionInfo());
      adapter.cancelClicked();
      subject.costCenterId = 'CostcenterID';
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.repriceCostLibraryItem(data);
      subject.getRepricedCLItemsObservable$.subscribe((result) => {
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
      estimateItem.wbsItemsByCode = {'BNi': new WbsItem(estimateItem.id, 'id', 'BNi', 'BNi')};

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
      spyOnProperty(costLibraryFacade, 'allCostlibraries$').and.returnValue(of([costLibraries]) as any);
      const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);
      const ctSvc = TestBed.inject(CosttypeService);
      const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes) as any);
      const adapter = new ModalAdapter('costCenterModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [adapter], translation);
      subject.costCenterId = 'CostcenterID';
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.repriceCostLibraryItem(data);
      subject.getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result;
        expect(getItemByIds).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalled();
        expect(subject.itemsToUpdate).toBeDefined();
      });
    });

    it('repriceCostLibraryItem with different cost library', () => {
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = 1;
      const costTypes: CostTypeDto[] = [];
      costTypes.push(ctMat);
      const estimateItem = new EstimateItem(new Estimate('', ''), '1');
      estimateItem.costLibraryItemId = 'CLItemId';
      estimateItem.costLibraryId = 'LibraryID';
      const estimateItems: EstimateItem[] = [];
      estimateItems.push(estimateItem);
      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = '1';
      data.estimateItems = estimateItems;
      data.fieldNames = [
        'costItemsByCode.Labor.conversionByUnit',
        'costItemsByCode.Labor.rate',
      ];
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
      const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);

      const ctSvc = TestBed.inject(CosttypeService);
      const spy2 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(costTypes) as any);
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [], translation);
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.repriceCostLibraryItem(data);
      subject.getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(subject.itemsToUpdate).toBeDefined();
      });
      expect(subject.itemRepriced).toBeFalsy();
    });

    it('filters out assembly headers before repricing cost library items', () => {
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = CostTypeFlags.ConversionZeroIsOne;
      const localCostTypes: CostTypeDto[] = [ctMat];

      const regularEstimateItem = new EstimateItem(new Estimate('', ''), '1');
      regularEstimateItem.costLibraryItemId = 'CLItemId';
      regularEstimateItem.costLibraryId = 'LibraryID';
      regularEstimateItem.costItemsByCode['Labor'] = new CostItem('EstimateID', 'CostId');
      regularEstimateItem.costItemsByCode['Labor'].code = 'Labor';

      const assemblyHeaderEstimateItem = new EstimateItem(new Estimate('', ''), '2');
      assemblyHeaderEstimateItem.costLibraryItemId = 'AssemblyHeaderClItemId';
      assemblyHeaderEstimateItem.costLibraryId = 'LibraryID';
      assemblyHeaderEstimateItem.isAssemblyHeader = true;

      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = 'OriginalCLID';
      data.estimateItems = [regularEstimateItem, assemblyHeaderEstimateItem];
      data.fieldNames = [
        'costItemsByCode.Labor.conversionByUnit',
        'costItemsByCode.Labor.rate',
      ];

      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
      const getItemByIds = spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);

      const ctSvc = TestBed.inject(CosttypeService);
      spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of(localCostTypes) as any);

      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [], translation);
      subject.repriceCostLibraryItem(data);

      expect(subject.estimateItems).toEqual([regularEstimateItem]);
      expect(subject.selectedItemIds).toEqual(['CLItemId']);
      expect(getItemByIds).toHaveBeenCalledWith(['CLItemId']);
    });
  });

  describe('getNextEstimateItem', () => {
    it("get Next EstimateItem",()=>{
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);

      const ctSvc = TestBed.inject(CosttypeService);
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [], translation);
      subject.estimateItemIndex = 0;
      const estimateItems: EstimateItem[] = [];
      const estimateItem = new EstimateItem(new Estimate('', ''), '1');
      estimateItems.push(estimateItem);
      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = '1';
      data.estimateItems = estimateItems;
      const spy = spyOn(subject.estimateItemIndexSubject,"next");
      subject.getNextEstimateItem();
      expect(spy).toHaveBeenCalled();
      expect(subject.estimateItemIndex).toEqual(1);

      subject.estimateItems = estimateItems;
      subject.estimateItemIndex = estimateItems.length - 1;
      subject.getNextEstimateItem();
      expect(subject.costItemsRepriced).toBeTruthy();
    });
  });

  describe('updateEstimateItemCostCenter', () => {
    it('should updated cost center in estimate item',()=>{
      const estimateItem = new EstimateItem(new Estimate('', ''), '1');
      estimateItem.costItemsByCode["Labor"] = new CostItem('1','1');
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);

      const ctSvc = TestBed.inject(CosttypeService);
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [], translation);
      subject.updateEstimateItemCostCenter(estimateItem, "Labor", '1');
      expect(estimateItem.costItemsByCode["Labor"].costCenterId).toBeUndefined();
    });
  });

  describe('addCostType', () => {
    it("add cost type",()=>{ // COVERAGE_ONLY
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);

      const ctSvc = TestBed.inject(CosttypeService);
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [], translation);
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = 1;
      const costTypes: CostTypeDto[] = [];
      costTypes.push(ctMat);

      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.addCostType('1', [new CostCenterDto()])
    });
  });

  describe('createJsonPatch', () => {
    it('create Json Patch',()=>{
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const costLibraryFacade = TestBed.inject(CostLibrariesFacade);

      const ctSvc = TestBed.inject(CosttypeService);
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [], translation);
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = 1;
      const costTypes: CostTypeDto[] = [];
      costTypes.push(ctMat);

      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      const clItemUpdateCostType = {
        costItem:
      {
        code: null,
        conversion: 2,
        costCenterId: "123e9974-cdb3-4631-b6b4-e56fd4ec3d44",
        costTypeId: "1",
        flags: 0,
        jobCostCategoryId: null,
        quantityAdjustment: 0,
        rate: 22,
        unit: null,
        unitCost: 44,
      },
        costTypeCode: "Labor@south"
      }
      subject.createJsonPatch("unitCost",4, clItemUpdateCostType, "1");
      expect(subject.itemPatches.items.length).toBeGreaterThan(0);
      expect(subject.itemRepriced).toBe(true);
    });
  });

  describe('getCLItemCostsDetail', () => {
    it("should update even if there is no costcenter and costtype in CL Item",()=>{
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
      const ctSvc = TestBed.inject(CosttypeService);
      const adapter = new ModalAdapter('costCenterModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
      subject = new RepriceCostLibraryItem(clItemSvc, ctSvc, costLibraryFacade, [adapter], translation);

      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.costLibraries = [
        {
          id: 'LibraryId',
          isOnline: true,
          name: 'CL 2',
          isDefault: true,
          workBreakdownTypeIds: ['1', '2'],
          costCenters: []
        } as CostLibraryDto,
        { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto
      ];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.libraryId = 'LibraryId';
      item.costs = { 'Labor': new CostDto() };

      expect(subject.getCLItemCostsDetail(item, "Labor", estimateItem)).toEqual({costTypeCode: "Labor", costItem: new CostDto()});

    })
  });
});
