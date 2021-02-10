import { TestBed } from '@angular/core/testing';
import { CreateCustomItemService } from './create-custom-item.service';
import { StateService } from '../application-services/state.service';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { of } from 'rxjs';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ItemLibrarySearchService } from '@hcworkspace/hcui/content-providers/item-library/data-access';

describe('CreateCustomItemService', () => {
  beforeEach(() => {
    const takeoffStateService = {};
    const picklistFacadeStub = {};
    const luckinsSearchServiceStub = {};
    const topazSearchServiceStub = {};
    const estimatesFacadeStub = {};
    const contentProviderFacadeStub = {};
    const itemLibrarySearchServiceStub = {};
    TestBed.configureTestingModule({
      providers: [
        CreateCustomItemService,
        { provide: StateService, useFactory: () => takeoffStateService },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacadeStub },
        { provide: ItemLibrarySearchService, useFactory: () => itemLibrarySearchServiceStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CreateCustomItemService);
    expect(subject).toBeTruthy();
  });

  describe('createCustomItemFromCatalog', () => {
    it('should create a custom item for the specified item id when the catalog key is "building-data" catalog', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewBDItem = jasmine.createSpy('createNewBDItem');

      const subject = TestBed.inject(CreateCustomItemService);
      subject.createCustomItemFromCatalog('1', 'building-data');

      expect(picklistFacade.createNewBDItem).toHaveBeenCalledWith('1');
    });

    it('should create a custom item with details from item library when the item orignates from "item-library" catalog', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const itemLibrarySearchService = TestBed.inject(ItemLibrarySearchService);
      itemLibrarySearchService.getItemDetails = () => of(<any>{
        id: '12344567',
        catalogNumber: "asdf1234",
        manufacturer: "test manufacturer",
        description: "Test description",
        sizeString: "No Size",
        quantityIs: 1,
        pricePer: "100",
        price: "123.89",
        labor: "test labor",
        itemType: "Test Type",
        material: "copper"
      });
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createCustomItemFromCatalog('12344567', 'item-library');

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: "Test description",
        size: "No Size",
        catalogueNumber: "asdf1234",
        shortDescription: 'Length',
        laborHours: "test labor",
        unitPrice: "123.89",
        fittingEntryId: '12344567',
        luckinsManufacturerName: 'test manufacturer',
        catalog: Catalog.Custom,
        product: "Test Type",
        pricePerUnit: "100",
        materialName: "copper"
      });
    });

    it('should create a custom item with details from Luckins including additional product information when the item orignates from "luckins-uk" catalog', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService);
      luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: {
            shortDescription: 'luckins-item-description',
            catalogueNumber: 'cat-number',
            product: { id: 'product-info' }
          },
          sizesString: ['size'],
          sizes: [{ priceQuantity: 100, priceUnit: 'M' }],
          manufacturerName: 'manufacturer'
        })
      );

      const subject = TestBed.inject(CreateCustomItemService);
      subject.createCustomItemFromCatalog('1', 'luckins-uk');

      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: 'luckins-item-description',
        size: 'size',
        shortDescription: 'M',
        pricePerUnit: '100',
        fittingEntryId: 'item-code',
        luckinsManufacturerName: 'manufacturer',
        catalogueNumber: 'cat-number',
        materialName: undefined,
        product: { id: 'product-info' }
      });
    });

    it('should create a custom item with details from Luckins when the item orignates from "luckins-uk" catalog', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService);
      luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number' },
          sizesString: ['size'],
          sizes: [{ priceQuantity: 100, priceUnit: 'M' }],
          manufacturerName: 'manufacturer'
        })
      );

      const subject = TestBed.inject(CreateCustomItemService);
      subject.createCustomItemFromCatalog('1', 'luckins-uk');

      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: 'luckins-item-description',
        size: 'size',
        shortDescription: 'M',
        pricePerUnit: '100',
        fittingEntryId: 'item-code',
        luckinsManufacturerName: 'manufacturer',
        catalogueNumber: 'cat-number',
        materialName: undefined,
        product: undefined
      });
    });

    it('should create a custom item with details from Luckins when the item orignates from "luckins-igh" catalog', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService);
      luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number' },
          sizesString: ['size'],
          sizes: [{ priceQuantity: 100, priceUnit: 'M' }],
          manufacturerName: 'manufacturer'
        })
      );

      const subject = TestBed.inject(CreateCustomItemService);
      subject.createCustomItemFromCatalog('1', 'luckins-igh');

      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: 'luckins-item-description',
        size: 'size',
        shortDescription: 'M',
        pricePerUnit: '100',
        fittingEntryId: 'item-code',
        luckinsManufacturerName: 'manufacturer',
        catalogueNumber: 'cat-number',
        materialName: undefined
      });
    });

    [{ catalogKey: 'topaz-electrical-us' }, { catalogKey: 'topaz-electrical-ca' }].forEach(testCase => {
      it(`should create a custom item with details from Topaz when the item orignates from "${testCase.catalogKey}" catalog`, () => {
        const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
        picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

        const topazSearchService = TestBed.inject(TopazSearchService);
        topazSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of(<any>{
            fittingEntryID: '12344567',
            manufacturerName: 'test manufacturer',
            longDescription: 'Test description',
            size: 'No Size',
            usCatalogueNumber: '123446556',
            usPrice: '123.89',
            trimbleLabor: 'test labor',
            measureType: 'Length',
            product: 'Test Type',
            pricePerUnit: '100'
          })
        );
        const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

        // Act
        subject.createCustomItemFromCatalog('12344567', testCase.catalogKey);

        // Assert
        expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
          itemName: 'Test description',
          size: 'No Size',
          shortDescription: 'Length',
          laborHours: 'test labor',
          unitPrice: '123.89',
          fittingEntryId: '12344567',
          luckinsManufacturerName: 'test manufacturer',
          catalogueNumber: '123446556',
          catalog: Catalog.Topaz,
          product: 'Test Type',
          pricePerUnit: '100'
        });
      });
    });
  });

  describe('createNewCustomItem', () => {
    it('should create the item using the specified item details', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createNewCustomItem(<any>{ estimateId: 'estimate-id', itemName: 'custom-item', pricePerUnit: '100' });

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith(<any>{
        estimateId: 'estimate-id',
        itemName: 'custom-item',
        pricePerUnit: '100'
      });
    });

    it('should create the item with a priceUnit value of "1" when no value is specified', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createNewCustomItem(<any>{ estimateId: 'estimate-id', itemName: 'custom-item' });

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith(<any>{
        estimateId: 'estimate-id',
        itemName: 'custom-item',
        pricePerUnit: '1'
      });
    });
  });
});
