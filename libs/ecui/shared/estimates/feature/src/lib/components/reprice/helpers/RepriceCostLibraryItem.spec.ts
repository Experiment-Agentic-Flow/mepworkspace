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
import { CostItem,  Estimate, EstimateItem, WbsHierarchy, WbsItemFlags, WbsType, CostType as EstCostType } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { of, ReplaySubject } from 'rxjs';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { SelectDialogComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { selectionInfo } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { RepriceCostLibraryItem } from './RepriceCostLibraryItem';
import { RepriceDetails } from './reprice-details';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';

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
  item.libraryId = 'LibraryID';
  item.workBreakDownIds = {};
  results.push(item);
  beforeEach(
    async() => {
      const costLibraryItemServiceStub = <any>{
        getItemsByIds() {
          return of(results);
        },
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
        ],
      }).compileComponents();
    });

  beforeEach(() => {
    translation = TestBed.inject(TranslocoService);
    const translationSpy = jest.spyOn(translation, 'translate');
    translationSpy.mockReturnValue("");
  });

  function addCostTypesToEstimate(estimate: Estimate, costTypes: CostTypeDto[]) {
    costTypes.forEach((ct) => {
      const ect = new EstCostType(estimate, '1', 'ct', 'ct');
      ect.fromDto(ct);
      estimate.costTypes.add(ect);    
    });
  }

  describe ("repriceCostLibraryItem", () => {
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
    const estimate = new Estimate('estid', 'estname');
    addCostTypesToEstimate(estimate, [ctMat]);

    const estimateItem = new EstimateItem(estimate, '1');
    estimateItem.costLibraryItemId = 'CLItemId1';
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

    beforeEach(() => {

    });
        
    it('should set deletedItemColumnHeadersLogic costLibrary to deleted library message when libraryId is set but not found in costLibraries', () => {
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);
  
      const adapter = new ModalAdapter('tableModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      
      let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
      let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();
      getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        expect(subject.itemsToUpdate).toBeDefined();
      });
  
      subject = new RepriceCostLibraryItem(clItemSvc, [adapter], translocoService);
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);

      expect(subject.itemRepriced).toBeFalsy();
      expect(subject.deletedItemColumnHeadersLogic.rows[0].costLibrary).toBe(translocoService.translate<string>("estimates.estimate.repriceProblemItemsPopup.deletedLibraryMessage"));
      expect(getItemByIds).toHaveBeenCalled();
      expect(subject.deletedItemColumnHeadersLogic.rows.length).toBe(1);
      expect(subject.deletedItemColumnHeadersLogic.rows[0].code).toBe(estimateItem.code);
    });

    it('should set deletedItemColumnHeadersLogic costLibrary to no cost library message when estimateItem has no libraryId', () => {
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);
  
      const adapter = new ModalAdapter('tableModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      
      let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
      let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();
      getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        expect(subject.itemsToUpdate).toBeDefined();
      });
  
      estimateItem.costLibraryId = '';
      subject = new RepriceCostLibraryItem(clItemSvc, [adapter], translocoService);
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);

      expect(subject.itemRepriced).toBeFalsy();
      expect(subject.deletedItemColumnHeadersLogic.rows[0].costLibrary).toBe(translocoService.translate<string>("estimates.estimate.repriceProblemItemsPopup.noCostLibraryMessage"));
      expect(getItemByIds).toHaveBeenCalled();
      expect(subject.deletedItemColumnHeadersLogic.rows.length).toBe(1);
    });    
  });

  it('should reprice cost items when estimate item cost center matches and getItemsByIds returns results', () => {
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
    const estimate = new Estimate('estid', 'estname');
    addCostTypesToEstimate(estimate, [ctMat]);    
    let estimateItem = new EstimateItem(estimate, '1');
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
      'takeoffunit',
    ];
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
    const clItemSvc = TestBed.inject(CostLibraryItemService);

    const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);
    const adapter = new ModalAdapter('costCenterModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
    subject = new RepriceCostLibraryItem(clItemSvc, [adapter], translation);
    adapter.confirmClicked(new selectionInfo());
    adapter.cancelClicked();
    subject.costCenterId = 'CostcenterID';
    subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));

    let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
    let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();    

    getRepricedCLItemsObservable$.subscribe((result) => {
      subject.itemsToUpdate = result.itemsToUpdate;
      expect(getItemByIds).toHaveBeenCalled();
      expect(subject.itemsToUpdate).toBeDefined();
    });

    subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);

  });

  describe('repriceCostLibraryItem with WBS', () => {
    let clItemSvc: CostLibraryItemService;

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
    const estimate = new Estimate('estid', 'estname');
    addCostTypesToEstimate(estimate, [ctMat]);    
    const estimateItem = new EstimateItem(estimate, '1');

    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    estimateItem.costItemsByCode = {};
    estimateItem.costItemsByCode['Labor'] = costItem;
    const wbsType = new WbsType(estimate, 'wbsTypeId', 'BNi Level 1', 'BNi#1');
    const wbsHierarchy = new WbsHierarchy(estimate, "wbsHierarchyId", 'BNi', 'BNi', [wbsType])
    const wbsItem = new WbsItem(estimate, 'wbsItemId', 'WbsItemName', 'WbsItemCode', wbsType);
    const wbsItem2 = new WbsItem(estimate, 'wbsItemId2', 'WbsItem2Name', 'WbsItem2Code', wbsType);
    const unassignedWbsItem = new WbsItem(estimate, 'estItemId', '', '', wbsType);
    unassignedWbsItem.wbsItemFlags |= WbsItemFlags.IsUnassignedWbs;

    wbsType.wbsHierarchy = wbsHierarchy;
    wbsType.wbsItems.add(wbsItem);
    wbsType.wbsItems.add(wbsItem2);
    wbsType.wbsItems.add(unassignedWbsItem);

    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsType);
    estimate.wbsItems.add(wbsItem);
    estimate.wbsItems.add(wbsItem2);
    estimate.wbsItems.add(unassignedWbsItem);

    const estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);

    const adapter = new ModalAdapter('costCenterModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
    const costLibraries = [
      {
        id: estimateItem.costLibraryId,
        isOnline: true,
        name: 'CL 2',
        isDefault: true,
        workBreakdownTypeIds: [wbsHierarchy.id]
      } as CostLibraryDto,
      { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto
    ];

    const data = new RepriceDetails();
    data.originalCLId = 'OriginalCLID';
    data.libraryId = 'OriginalCLID';
    data.estimateItems = estimateItems;

    beforeEach(() => {
      clItemSvc = TestBed.inject(CostLibraryItemService);

      subject = new RepriceCostLibraryItem(clItemSvc, [adapter], translation);
      subject.costCenterId = 'CostcenterID';
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
    });

    it('should work with item fields and costitem fields', () => {
      data.fieldNames = [
        'costItemsByCode.Labor.conversionByUnit',
        'costItemsByCode.Labor.rate',
        'takeoffunit',
      ];
      const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);

      let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
      let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();

      getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        expect(subject.itemsToUpdate).toBeDefined();
      });

      subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);
    });

    it('should change WBS assignment from one WbsItem to another WbsItem', () => {
      estimateItem.wbsItemsByCode = {};
      estimateItem.wbsItemsByCode[wbsType.code] = wbsItem;

      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = 'OriginalCLID';
      data.estimateItems = estimateItems;
      data.fieldNames = ['wbsItemsByCode.' + wbsType.code];

      const costLibraryItemsForWbs = cloneDeep(results);
      costLibraryItemsForWbs[0].workBreakDownIds[wbsType.code] = wbsItem2.id;

      const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(costLibraryItemsForWbs) as any);

      let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
      let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();

      getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        
        let patch = subject.itemsToUpdate?.['CLItemId'];
        let patchItem = patch?.items[0];
        expect(patchItem).toBeDefined();

        expect(patchItem.op).toBe('replace');
        expect(patchItem.path).toBe('/workBreakDownIds/BNi#1');
        expect(patchItem.value).toBe(wbsItem.id);        
      });

      subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);
    });

    it('should change WBS assignment from unassigned to another WbsItem', () => {
      estimateItem.wbsItemsByCode = {};
      estimateItem.wbsItemsByCode[wbsType.code] = wbsItem;

      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = 'OriginalCLID';
      data.estimateItems = estimateItems;
      data.fieldNames = [
        'wbsItemsByCode.' + wbsType.code
      ];
      const costLibraryItemsForWbs = cloneDeep(results);
      costLibraryItemsForWbs[0].workBreakDownIds = {};

      const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(costLibraryItemsForWbs) as any);

      let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
      let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();

      getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        let patch = subject.itemsToUpdate?.['CLItemId'];
        let patchItem = patch?.items[0];
        expect(patchItem).toBeDefined();

        expect(patchItem).toBeDefined();
        expect(patchItem.op).toBe('add');
        expect(patchItem.path).toBe('/workBreakDownIds/BNi#1');
        expect(patchItem.value).toBe(wbsItem.id);
      });      

      subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);
    });

    it('should change WBS assignment from a WbsItem to unassigned', () => {
      estimateItem.wbsItemsByCode = {};
      estimateItem.wbsItemsByCode[wbsType.code] = unassignedWbsItem;

      const data = new RepriceDetails();
      data.originalCLId = 'OriginalCLID';
      data.libraryId = 'OriginalCLID';
      data.estimateItems = estimateItems;
      data.fieldNames = [
        'wbsItemsByCode.' + wbsType.code
      ];
      const costLibraryItemsForWbs = cloneDeep(results);
      costLibraryItemsForWbs[0].workBreakDownIds[wbsType.code] = wbsItem.id;

      const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(costLibraryItemsForWbs) as any);

      let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
      let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();
      getRepricedCLItemsObservable$.subscribe((result) => {
        subject.itemsToUpdate = result.itemsToUpdate;
        expect(getItemByIds).toHaveBeenCalled();
        
        let patch = subject.itemsToUpdate?.['CLItemId'];
        let patchItem = patch?.items[0];
        expect(patchItem).toBeDefined();

        expect(patchItem).toBeDefined();
        expect(patchItem.op).toBe('remove');
        expect(patchItem.path).toBe('/workBreakDownIds/BNi#1');
      });

      subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);
    });
  });

  it('should not reprice estimate items when libraryId differs from originalCLId', () => {
    const ctMat = new CostTypeDto();
    ctMat.name = 'Labor';
    ctMat.code = 'Labor';
    ctMat.id = '1';
    ctMat.quantityAdjustmentMethod = 1;
    ctMat.conversionFlags = 1;
    const costTypes: CostTypeDto[] = [];
    costTypes.push(ctMat);
    const estimate = new Estimate('estid', 'estname');
    addCostTypesToEstimate(estimate, [ctMat]);

    const estimateItem = new EstimateItem(estimate, '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    const estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    const data = new RepriceDetails();
    data.originalCLId = 'OriginalCLID';
    data.libraryId = 'LibraryID';
    data.estimateItems = estimateItems;
    data.fieldNames = [
      'costItemsByCode.Labor.conversionByUnit',
      'costItemsByCode.Labor.rate',
    ];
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
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);
    let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
    let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();
    
    getRepricedCLItemsObservable$.subscribe((result) => {
      subject.itemsToUpdate = result.itemsToUpdate;
      expect(subject.itemsToUpdate).toBeDefined();
    });

    subject = new RepriceCostLibraryItem(clItemSvc, [], translation);
    subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
    subject.applyRepricing(data, getRepricedCLItemsSubject, estimate, costLibraries);

    expect(subject.itemRepriced).toBeFalsy();
    expect(subject.estimateItems.length).toBe(1);
    expect(getItemByIds).toHaveBeenCalledWith(['CLItemId']);
  });

  it('filters out assembly headers before repricing cost library items', () => {
    const ctMat = new CostTypeDto();
    ctMat.name = 'Labor';
    ctMat.code = 'Labor';
    ctMat.id = '1';
    ctMat.quantityAdjustmentMethod = 1;
    ctMat.conversionFlags = CostTypeFlags.ConversionZeroIsOne;
    const estimate = new Estimate('estid', 'estname');
    addCostTypesToEstimate(estimate, [ctMat]);
   
    const regularEstimateItem = new EstimateItem(estimate, '1');
    regularEstimateItem.costLibraryItemId = 'CLItemId';
    regularEstimateItem.costLibraryId = 'LibraryID';
    regularEstimateItem.costItemsByCode['Labor'] = new CostItem('EstimateID', 'CostId');
    regularEstimateItem.costItemsByCode['Labor'].code = 'Labor';

    const assemblyHeaderEstimateItem = new EstimateItem(estimate, '2');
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
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const getItemByIds = jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);
    let getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
    let getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();

    subject = new RepriceCostLibraryItem(clItemSvc, [], translation);
    subject.applyRepricing(data, getRepricedCLItemsSubject, regularEstimateItem.estimate, costLibraries);

    expect(subject.estimateItems).toEqual([regularEstimateItem]);
    expect(subject.selectedItemIds).toEqual(['CLItemId']);
    expect(getItemByIds).toHaveBeenCalledWith(['CLItemId']);
  });

  it('should increment estimateItemIndex and emit subject when items remain, and mark costItemsRepriced when last item processed', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);

    subject = new RepriceCostLibraryItem(clItemSvc, [], translation);
    subject.estimateItemIndex = 0;
    const estimateItems: EstimateItem[] = [];
    const estimate = new Estimate('estid', 'estname');    
    const estimateItem = new EstimateItem(estimate, '1');
    estimateItems.push(estimateItem);
    const spy = jest.spyOn(subject.estimateItemIndexSubject,"next");
    subject.getNextEstimateItem();
    expect(spy).toHaveBeenCalled();
    expect(subject.estimateItemIndex).toEqual(1);

    subject.estimateItems = estimateItems;
    subject.estimateItemIndex = estimateItems.length - 1;
    subject.getNextEstimateItem();
    expect(subject.costItemsRepriced).toBeTruthy();
  });

  describe('updateEstimateItemCostCenter',()=>{
    it('should update cost center on returned cloned estimate item but leave original unchanged', () => {
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = CostTypeFlags.ConversionZeroIsOne;
          
      const estimate = new Estimate('estid', 'estname');  
      addCostTypesToEstimate(estimate, [ctMat]);      
      const estimateItem = new EstimateItem(estimate, '1');
      estimateItem.costItemsByCode["Labor"] = new CostItem('1','1'); 
      const clItemSvc = TestBed.inject(CostLibraryItemService);

      subject = new RepriceCostLibraryItem(clItemSvc, [], translation);
      const result = subject.updateEstimateItemCostCenter(estimateItem, "Labor", '1');
      expect(estimateItem.costItemsByCode["Labor"].costCenterId).toBeUndefined();
      expect(result.costItemsByCode["Labor"].costCenterId).toBe('1');
    });
  });

  describe('addCostType', () => {  
    it('should add cost type patch when cost type with matching id exists', () => {
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      subject = new RepriceCostLibraryItem(clItemSvc, [], translation);
      const ctMat = new CostTypeDto();
      ctMat.name = 'Labor';
      ctMat.code = 'Labor';
      ctMat.id = '1';
      ctMat.quantityAdjustmentMethod = 1;
      ctMat.conversionFlags = 1;
      const costTypes: CostTypeDto[] = [];
      costTypes.push(ctMat);
      subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
      subject.addCostType('1', [new CostCenterDto()]);
      expect(subject.costTypesPatches.items.length).toBe(1);
    });
  });

  describe('createJsonPatch', () => {  
    it('should create json patch entries and set itemRepriced to true when field values differ', () => {
      const clItemSvc = TestBed.inject(CostLibraryItemService);
      subject = new RepriceCostLibraryItem(clItemSvc, [], translation);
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
    it('should return cost detail with Labor costTypeCode when CL item has no costCenter and no costType',()=>{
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

    const estimate = new Estimate('estid', 'estname');   
    addCostTypesToEstimate(estimate, [ctMat]);

    let estimateItem = new EstimateItem(estimate, '1');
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

    const adapter = new ModalAdapter('costCenterModal', new BsComponentModalComponent(), new SelectDialogComponent(null));
    subject = new RepriceCostLibraryItem(clItemSvc, [adapter], translation);
  
    subject.costTypes = costTypes.map((ctDto) => CostTypeVM.fromDto(ctDto));
    subject.costLibraries = [
      {
        id: 'LibraryID',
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
    item.libraryId = 'LibraryID';
    item.costs = { 'Labor': new CostDto() };

    expect(subject.getCLItemCostsDetail(item, "Labor", estimateItem)).toEqual({costTypeCode: "Labor", costItem: new CostDto()});
    });
  });
});
  
