import { TestBed } from '@angular/core/testing';
import { UpdateAssemblyHelperService } from './update-assembly-helper.service';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import {
  AssemblyItemUi,
  AssemblyOrchestrationRequest,
  ContentList,
  CalculationBaseType,
  DesignationComponent,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { AssemblyCategory, AssemblyType, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { AssemblyItemSourceType, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

describe('UpdateAssemblyHelperService', () => {
  let selectedList: ContentList;
  let request: AssemblyOrchestrationRequest;
  let trackingAssemblyItems: AssemblyItemUi[];

  beforeEach(() => {
    const assemblyLibrarySearchServiceSpy = MockService(AssemblyLibrarySearchService);
    const trimbleContentExplorerApiSpy = MockService(TrimbleContentExplorerApi, {
      updateContentItemsWithCustomProperties(contentItems, laborUnits) {
        return Promise.resolve(
          contentItems.map((item) => ({
            ...item,
          }))
        );
      },
    });
    const laborHelperServiceSpy = MockService(LaborHelperService);

    selectedList = {
      id: 'list-123',
      parentId: '',
    } as ContentList;

    request = {
      transactionId: '123',
      name: 'Update Assembly Test',
      key: 'assembly-key-123',
      assemblyId: 'assembly-123',
      assemblyType: AssemblyType.LengthAndCount,
      assemblyItems: [
        {
          id: 'item-1',
          source: AssemblyItemSourceType.ContentListManager,
          quantity: 2,
          frequency: 1,
          calculationBase: CalculationBaseType.Count,
          sourceId: 'content-item-1',
          isQuotedItem: false,
        },
        {
          id: 'item-2',
          source: AssemblyItemSourceType.Topaz,
          quantity: 5,
          frequency: 2,
          calculationBase: CalculationBaseType.Length,
          sourceId: 'content-item-2',
          isQuotedItem: true,
        },
        {
          id: 'item-4',
          source: AssemblyItemSourceType.ContentListManager,
          quantity: 3,
          frequency: 1,
          calculationBase: CalculationBaseType.Count,
          sourceId: 'content-item-4',
          isQuotedItem: false,
        },
      ] as AssemblyItemUi[],
      assemblyCategory: AssemblyCategory.Assembly,
    } as AssemblyOrchestrationRequest;

    trackingAssemblyItems = [
      {
        id: 'item-1',
        source: AssemblyItemSourceType.ContentListManager,
        quantity: 2,
        frequency: 1,
        calculationBase: CalculationBaseType.Count,
        sourceId: 'content-item-1',
        isQuotedItem: false,
      },
      {
        id: 'item-2',
        source: AssemblyItemSourceType.Topaz,
        quantity: 6,
        frequency: 3,
        calculationBase: CalculationBaseType.Length,
        sourceId: 'content-item-2',
        isQuotedItem: true,
      },
      {
        id: 'item-3',
        source: AssemblyItemSourceType.ContentListManager,
        quantity: 3,
        calculationBase: CalculationBaseType.Count,
        sourceId: 'content-item-3',
        isQuotedItem: false,
      },
    ] as AssemblyItemUi[];

    TestBed.configureTestingModule({
      providers: [
        UpdateAssemblyHelperService,
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceSpy },
        { provide: TrimbleContentExplorerApi, useFactory: () => trimbleContentExplorerApiSpy },
        { provide: LaborHelperService, useFactory: () => laborHelperServiceSpy },
      ],
    });

    const lengthCountAssemblyComponents: any[] = [
      {
        componentId: 'content-item-1',
        productName: 'product-name-1',
        productClass: 'product-class-1',
        manufacturerName: 'manufacturer-name-1',
        installationType: 'installation-type-1',
        color: 'color-1',
        finish: 'finish-1',
        material: 'material-1',
        componentName: 'size-1',
        catalogNumber: 'catalog-number-1',
        quantity: 2,
        measureType: ItemMeasureType.Count,
        pricing: { uomQuantity: 1, list: 20 },
        labor: { uomQuantity: 0.5, laborValues: {}, value: 5 },
        catalog: 'catalog-1',
        frequency: 1,
        calculationType: CalculationBaseType.Count,
        isQuotedItem: false,
        source: AssemblyItemSourceType.ContentListManager,
      },
      {
        componentId: 'content-item-2',
        productName: 'product-name-2',
        productClass: 'product-class-2',
        manufacturerName: 'manufacturer-name-2',
        installationType: 'installation-type-2',
        color: 'color-2',
        finish: 'finish-2',
        material: 'material-2',
        componentName: 'NULL',
        catalogNumber: 'catalog-number-2',
        quantity: 5,
        measureType: ItemMeasureType.Length,
        traser: { column3Price: 10 },
        accubid: { labor: 5 },
        catalog: 'catalog-2',
        frequency: 2,
        calculationType: CalculationBaseType.Length,
        isQuotedItem: false,
        source: AssemblyItemSourceType.Topaz,
      },
      {
        componentId: 'content-item-4',
        productName: 'product-name-4',
        productClass: 'product-class-4',
        manufacturerName: 'manufacturer-name-4',
        installationType: 'installation-type-4',
        color: 'color-4',
        finish: 'finish-4',
        material: 'material-4',
        componentName: 'Not Specified',
        catalogNumber: 'catalog-number-4',
        quantity: 3,
        measureType: ItemMeasureType.Count,
        pricing: { uomQuantity: 1, list: 15 },
        labor: { uomQuantity: 0.25, laborValues: {}, value: 3 },
        catalog: 'catalog-4',
        frequency: 1,
        calculationType: CalculationBaseType.Count,
        isQuotedItem: false,
        source: AssemblyItemSourceType.ContentListManager,
      },
    ];

    const contentItems: ContentItem[] = [
      {
        itemId: 'content-item-1',
        itemDescription: 'product-name-1',
        itemType: 'product-class-1',
        manufacturerName: 'manufacturer-name-1',
        installationType: 'installation-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        size: 'size-1',
        catalogNumber: 'catalog-number-1',
        quantity: 2,
        measureType: ItemMeasureType.Count,
        priceQuantity: 1,
        laborQuantity: 0.5,
        unitPrice: 20,
        laborHours: 5,
        laborValues: {},
        catalog: 'catalog-1',
        assemblyItemFrequency: 1,
        assemblyItemCalculationBase: CalculationBaseType.Count,
        itemProps: {
          isQuotedItem: false,
        },
        laborType: LaborUnits.TrimbleLabor,
        laborOrigin: LaborOrigin.CompanyDefined,
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 1,
      },
      {
        itemId: 'content-item-2',
        itemDescription: 'product-name-2',
        itemType: 'product-class-2',
        manufacturerName: 'manufacturer-name-2',
        installationType: 'installation-type-2',
        material: 'material-2',
        color: 'color-2',
        finish: 'finish-2',
        size: 'No Size',
        catalogNumber: 'catalog-number-2',
        quantity: 5,
        measureType: ItemMeasureType.Length,
        priceQuantity: undefined,
        laborQuantity: undefined,
        unitPrice: 10,
        laborHours: 5,
        laborValues: {},
        catalog: 'catalog-2',
        assemblyItemFrequency: 2,
        assemblyItemCalculationBase: CalculationBaseType.Length,
        itemProps: {
          isQuotedItem: false,
        },
        laborType: LaborUnits.TrimbleLabor,
        laborOrigin: LaborOrigin.CompanyDefined,
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 1,
      },
      {
        itemId: 'content-item-4',
        itemDescription: 'product-name-4',
        itemType: 'product-class-4',
        manufacturerName: 'manufacturer-name-4',
        installationType: 'installation-type-4',
        material: 'material-4',
        color: 'color-4',
        finish: 'finish-4',
        size: 'No Size',
        catalogNumber: 'catalog-number-4',
        quantity: 3,
        measureType: ItemMeasureType.Count,
        priceQuantity: 1,
        laborQuantity: 0.25,
        unitPrice: 15,
        laborHours: 3,
        laborValues: {},
        catalog: 'catalog-4',
        assemblyItemFrequency: 1,
        assemblyItemCalculationBase: CalculationBaseType.Count,
        itemProps: {
          isQuotedItem: false,
          upc: 'upc-4',
          tsi: 'tsi-4',
        },
        laborType: LaborUnits.TrimbleLabor,
        laborOrigin: LaborOrigin.CompanyDefined,
        priceOrigin: PriceOrigin.CompanyDefined,
        discountMultiplier: 1,
      },
    ];

    const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
    jest
      .spyOn(assemblyLibrarySearchService, 'loadAssemblyComponentDetails')
      .mockReturnValueOnce(of({ items: lengthCountAssemblyComponents } as LengthCountAssemblyDetail));

    const trimbleContentExplorerApi = TestBed.inject(TrimbleContentExplorerApi);
    jest
      .spyOn(trimbleContentExplorerApi, 'updateContentItemsWithCustomProperties')
      .mockReturnValueOnce(Promise.resolve(contentItems));

    const laborHelperService = TestBed.inject(LaborHelperService);
    jest.spyOn(laborHelperService, 'getCustomItemLaborValueFromLaborValues').mockImplementation((laborHours, _, __) => {
      return laborHours;
    });

    jest.spyOn(discoveryItemMapper, 'laborHoursFromLaborValue').mockImplementation((laborHours, _, __) => {
      return laborHours;
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(UpdateAssemblyHelperService);
    expect(service).toBeTruthy();
  });

  describe('Update Assembly', () => {
    let updateAssemblyRequest: UpdateAssemblyRequest;
    beforeEach(() => {
      const service = TestBed.inject(UpdateAssemblyHelperService);
      service
        .setupUpdateAssemblyRequest(request, selectedList, trackingAssemblyItems, LaborUnits.TrimbleLabor, 'estimateId')
        .subscribe((result) => (updateAssemblyRequest = result));
    });

    it('should create update assembly request with the correct assembly ID', () => {
      expect(updateAssemblyRequest.assemblyId).toEqual('assembly-123');
    });

    it('should create update assembly request with the updated description', () => {
      expect(updateAssemblyRequest.description).toEqual('Update Assembly Test');
    });

    it('should create update assembly request with a correlation ID', () => {
      expect(updateAssemblyRequest.correlationId).toBeDefined();
    });

    it('should create update assembly request with the transaction ID', () => {
      expect(updateAssemblyRequest.transactionId).toEqual('123');
    });

    it('should create update assembly request with the key', () => {
      expect(updateAssemblyRequest.key).toEqual('assembly-key-123');
    });

    it('should create update assembly request with the selected list ID', () => {
      expect(updateAssemblyRequest.listId).toEqual('list-123');
    });

    it('should create update assembly request with the assembly category', () => {
      expect(updateAssemblyRequest.assemblyCategory).toEqual(AssemblyCategory.Assembly);
    });

    it('should create update assembly request with the assembly type', () => {
      expect(updateAssemblyRequest.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should create update assembly request with the number of items', () => {
      expect(updateAssemblyRequest.items.length).toEqual(3);
    });

    it('should mark new items as Create', () => {
      const newItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-4');
      expect(newItem.operation).toEqual('Create');
    });

    it('should mark modified items as Update', () => {
      const modifiedItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-2');
      expect(modifiedItem.operation).toEqual('Update');
    });

    it('should not include unmodified items in the request', () => {
      const unmodifiedItem = updateAssemblyRequest.items.find((item) => item.itemId === 'item-1');
      expect(unmodifiedItem).toBeUndefined();
    });

    it('should mark deleted items as Delete', () => {
      const deletedItem = updateAssemblyRequest.items.find((item) => item.itemId === 'item-3');
      expect(deletedItem.operation).toEqual('Delete');
    });
  });

  describe('Update Designation', () => {
    let updateAssemblyRequest: UpdateAssemblyRequest;

    beforeEach(() => {
      const service = TestBed.inject(UpdateAssemblyHelperService);
      request.assemblyCategory = AssemblyCategory.Designation;
      service
        .setupUpdateAssemblyRequest(request, selectedList, trackingAssemblyItems, LaborUnits.TrimbleLabor, 'estimateId')
        .subscribe((result) => (updateAssemblyRequest = result));
    });

    it('should create update assembly request with the correct assembly ID', () => {
      expect(updateAssemblyRequest.assemblyId).toEqual('assembly-123');
    });

    it('should create update assembly request with the updated description', () => {
      expect(updateAssemblyRequest.description).toEqual('Update Assembly Test');
    });

    it('should create update assembly request with a correlation ID', () => {
      expect(updateAssemblyRequest.correlationId).toBeDefined();
    });

    it('should create update assembly request with the estimate ID', () => {
      expect(updateAssemblyRequest.estimateId).toEqual('estimateId');
    });

    it('should create update assembly request with the key', () => {
      expect(updateAssemblyRequest.key).toEqual('assembly-key-123');
    });

    it('should create update assembly request with the transaction ID', () => {
      expect(updateAssemblyRequest.transactionId).toEqual('123');
    });

    it('should create update assembly request with the selected list ID', () => {
      expect(updateAssemblyRequest.listId).toEqual('list-123');
    });

    it('should create update assembly request with the assembly category', () => {
      expect(updateAssemblyRequest.assemblyCategory).toEqual(AssemblyCategory.Designation);
    });

    it('should create update assembly request with the assembly type', () => {
      expect(updateAssemblyRequest.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    it('should create update assembly request with the number of items', () => {
      expect(updateAssemblyRequest.items.length).toEqual(4);
    });

    it('should mark new items as Create', () => {
      const newItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-4');
      expect(newItem.operation).toEqual('Create');
    });

    it('should have extended properties for new items', () => {
      const newItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-4');
      expect(newItem.extendedProperties).toEqual(
        expect.objectContaining({
          itemId: 'content-item-4',
          itemDescription: 'product-name-4',
          itemFrequency: 1,
          itemQuantity: 3,
          calculationBaseType: CalculationBaseType.Count,
          measureType: ItemMeasureType.Count,
          priceQuantity: 1,
          laborQuantity: 0.25,
          unitPrice: 15,
          labor: 3,
          catalog: 'catalog-4',
          catalogNumber: 'catalog-number-4',
          color: 'color-4',
          finish: 'finish-4',
          material: 'material-4',
          manufacturer: 'manufacturer-name-4',
          discountMultiplier: 1,
          sizeString: 'No Size',
          installationType: 'installation-type-4',
          priceOrigin: PriceOrigin.CompanyDefined,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: LaborOrigin.CompanyDefined,
          itemType: 'product-class-4',
          laborValues: {},
          upc: 'upc-4',
          tsi: 'tsi-4',
        } as DesignationComponent)
      );
    });

    it('should include upc and tsi in extended properties when present', () => {
      const newItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-4');
      expect(newItem.extendedProperties.upc).toBe('upc-4');
      expect(newItem.extendedProperties.tsi).toBe('tsi-4');
    });

    it('should mark modified items as Update', () => {
      const modifiedItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-2');
      expect(modifiedItem.operation).toEqual('Update');
    });

    it('should have extended properties for modified items', () => {
      const modifiedItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-2');
      expect(modifiedItem.extendedProperties).toEqual(
        expect.objectContaining({
          itemId: 'content-item-2',
          itemDescription: 'product-name-2',
          itemFrequency: 2,
          itemQuantity: 5,
          calculationBaseType: CalculationBaseType.Length,
          measureType: ItemMeasureType.Length,
          priceQuantity: 1,
          laborQuantity: 1,
          unitPrice: 10,
          labor: 5,
          catalog: 'catalog-2',
          catalogNumber: 'catalog-number-2',
          color: 'color-2',
          finish: 'finish-2',
          material: 'material-2',
          manufacturer: 'manufacturer-name-2',
          discountMultiplier: 1,
          sizeString: 'No Size',
          installationType: 'installation-type-2',
          priceOrigin: PriceOrigin.Quoted,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: LaborOrigin.CompanyDefined,
          itemType: 'product-class-2',
          laborValues: {},
        } as DesignationComponent)
      );
    });

    it('should include unmodified items in the request', () => {
      const unmodifiedItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-1');
      expect(unmodifiedItem.operation).toEqual('Unmodified');
    });

    it('should have extended properties for unmodified items', () => {
      const unmodifiedItem = updateAssemblyRequest.items.find((item) => item.item.sourceId === 'content-item-1');
      expect(unmodifiedItem.extendedProperties).toEqual(
        expect.objectContaining({
          itemId: 'content-item-1',
          itemDescription: 'product-name-1',
          itemFrequency: 1,
          itemQuantity: 2,
          calculationBaseType: CalculationBaseType.Count,
          measureType: ItemMeasureType.Count,
          priceQuantity: 1,
          laborQuantity: 0.5,
          unitPrice: 20,
          labor: 5,
          catalog: 'catalog-1',
          catalogNumber: 'catalog-number-1',
          color: 'color-1',
          finish: 'finish-1',
          material: 'material-1',
          manufacturer: 'manufacturer-name-1',
          discountMultiplier: 1,
          sizeString: 'size-1',
          installationType: 'installation-type-1',
          priceOrigin: PriceOrigin.CompanyDefined,
          laborType: LaborUnits.TrimbleLabor,
          laborOrigin: LaborOrigin.CompanyDefined,
          itemType: 'product-class-1',
          laborValues: {},
        } as DesignationComponent)
      );
    });

    it('should mark deleted items as Delete', () => {
      const deletedItem = updateAssemblyRequest.items.find((item) => item.itemId === 'item-3');
      expect(deletedItem.operation).toEqual('Delete');
    });

    it('should call loadAssemblyComponentDetails with the correct parameters', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      expect(assemblyLibrarySearchService.loadAssemblyComponentDetails).toHaveBeenCalledWith({
        items: [
          {
            sourceId: 'content-item-4',
            source: AssemblyItemSourceType.ContentListManager,
          },
          {
            sourceId: 'content-item-2',
            source: AssemblyItemSourceType.Topaz,
          },
          {
            sourceId: 'content-item-1',
            source: AssemblyItemSourceType.ContentListManager,
          },
        ],
      });
    });

    it('should call updateContentItemsWithCustomProperties with the correct parameters', () => {
      const trimbleContentExplorerApi = TestBed.inject(TrimbleContentExplorerApi);
      expect(trimbleContentExplorerApi.updateContentItemsWithCustomProperties).toHaveBeenCalledWith(
        [
          expect.objectContaining({
            itemId: 'content-item-1',
            itemDescription: 'product-name-1',
            assemblyItemFrequency: 1,
            quantity: 2,
            assemblyItemCalculationBase: CalculationBaseType.Count,
            measureType: ItemMeasureType.Count,
            priceQuantity: 1,
            laborQuantity: 0.5,
            unitPrice: 20,
            laborHours: 5,
            catalog: 'catalog-1',
            catalogNumber: 'catalog-number-1',
            color: 'color-1',
            finish: 'finish-1',
            material: 'material-1',
            manufacturerName: 'manufacturer-name-1',
            size: 'size-1',
            installationType: 'installation-type-1',
            itemType: 'product-class-1',
            laborValues: {},
            itemProps: {
              isQuotedItem: false,
            },
          } as ContentItem),
          expect.objectContaining({
            itemId: 'content-item-2',
            itemDescription: 'product-name-2',
            assemblyItemFrequency: 2,
            quantity: 5,
            assemblyItemCalculationBase: CalculationBaseType.Length,
            measureType: ItemMeasureType.Length,
            priceQuantity: undefined,
            laborQuantity: undefined,
            unitPrice: 10,
            laborHours: 5,
            catalog: 'catalog-2',
            catalogNumber: 'catalog-number-2',
            color: 'color-2',
            finish: 'finish-2',
            material: 'material-2',
            manufacturerName: 'manufacturer-name-2',
            size: 'No Size',
            installationType: 'installation-type-2',
            itemType: 'product-class-2',
            laborValues: undefined,
            itemProps: {
              isQuotedItem: false,
            },
          } as ContentItem),
          expect.objectContaining({
            itemId: 'content-item-4',
            itemDescription: 'product-name-4',
            assemblyItemFrequency: 1,
            quantity: 3,
            assemblyItemCalculationBase: CalculationBaseType.Count,
            measureType: ItemMeasureType.Count,
            priceQuantity: 1,
            laborQuantity: 0.25,
            unitPrice: 15,
            laborHours: 3,
            catalog: 'catalog-4',
            catalogNumber: 'catalog-number-4',
            color: 'color-4',
            finish: 'finish-4',
            material: 'material-4',
            manufacturerName: 'manufacturer-name-4',
            size: 'No Size',
            installationType: 'installation-type-4',
            itemType: 'product-class-4',
            laborValues: {},
            itemProps: {
              isQuotedItem: false,
            },
          } as ContentItem),
        ],
        LaborUnits.TrimbleLabor
      );
    });

    it('should not include items which marked only as unmodified in the request', () => {
      const service = TestBed.inject(UpdateAssemblyHelperService);
      request.assemblyCategory = AssemblyCategory.Designation;
      request.assemblyItems = request.assemblyItems.filter((i) => i.sourceId === 'content-item-1');
      trackingAssemblyItems = trackingAssemblyItems.filter((i) => i.sourceId === 'content-item-1');
      service
        .setupUpdateAssemblyRequest(request, selectedList, trackingAssemblyItems, LaborUnits.TrimbleLabor, 'estimateId')
        .subscribe((result) => (updateAssemblyRequest = result));

      expect(updateAssemblyRequest.items.length).toEqual(0);
    });
  });
});
