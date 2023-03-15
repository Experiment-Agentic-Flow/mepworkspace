import { TestBed } from '@angular/core/testing';
import { CreateCustomItemService } from './create-custom-item.service';
import { StateService } from '../application-services/state.service';
import { LuckinsSearchService } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { of } from 'rxjs';
import { CreateJobItemModel, PicklistsFacade } from '@hcworkspace/hcui/legacy/picklist/data-access';
import {
  TopazItemViewModel,
  TopazSearchService,
} from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  ItemLibrarySearchResultsViewModel,
  ItemLibrarySearchService,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { Region } from '@hcworkspace/shared/application-settings/model';

describe('CreateCustomItemService', () => {
  beforeEach(() => {
    const takeoffStateService = {};
    const picklistFacadeStub = {};
    const luckinsSearchServiceStub = {};
    const topazSearchServiceStub = {};
    const itemLibrarySearchServiceStub = {};
    TestBed.configureTestingModule({
      providers: [
        CreateCustomItemService,
        { provide: StateService, useFactory: () => takeoffStateService },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
        { provide: ItemLibrarySearchService, useFactory: () => itemLibrarySearchServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentViewType$ = of(ContentViewType.NAElectrical);
    stateService.region$ = of('US');
    
    const subject = TestBed.inject(CreateCustomItemService);
    expect(subject).toBeTruthy();
  });

  describe('createCustomItemFromCatalog', () => {
    [{ region: 'US' }, { region: 'CA' }].forEach((testCase) => {
      it(`should create a custom item for the specified item id when content type is NA mechanical and region is "${testCase.region}"`, () => {
        const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
        picklistFacade.createNewBDItem = jasmine.createSpy('createNewBDItem');

        const stateService = TestBed.inject(StateService);
        stateService.contentViewType$ = of(ContentViewType.NAMechanical);
        stateService.region$ = of(testCase.region as Region);

        const subject = TestBed.inject(CreateCustomItemService);
        subject.createCustomItemFromCatalog('1', 'building-data');

        expect(picklistFacade.createNewBDItem).toHaveBeenCalledWith('1');
      });
    });

    it('should create a custom item with details from item library when the item orignates from "item-library" catalog', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      stateService.region$ = of('US');

      const itemLibrarySearchService = TestBed.inject(ItemLibrarySearchService);
      itemLibrarySearchService.getItemDetails = () =>
        of({
          id: '12344567',
          catalogNumber: 'asdf1234',
          manufacturer: 'test manufacturer',
          description: 'Test description',
          sizeString: 'No Size',
          quantityIs: '1',
          pricePer: '100',
          price: 123.89,
          labor: 1,
          itemType: 'Test Type',
          material: 'copper',
          parentId: '',
          priceQuantity: 10,
          laborQuantity: 10,
        } as ItemLibrarySearchResultsViewModel);
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createCustomItemFromCatalog('12344567', 'item-library');

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: 'Test description',
        size: 'No Size',
        catalogueNumber: 'asdf1234',
        shortDescription: 'Length',
        laborHours: 1,
        unitPrice: 123.89,
        fittingEntryId: '12344567',
        luckinsManufacturerName: 'test manufacturer',
        catalog: Catalog.Custom,
        product: 'Test Type',
        pricePerUnit: '100',
        materialName: 'copper',
      } as CreateJobItemModel);
    });

    it('should create a custom item with details from Luckins including additional product information when ContentType is UK and region is UK', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');
      
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.region$ = of('UK');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService);
      luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: {
            shortDescription: 'luckins-item-description',
            catalogueNumber: 'cat-number',
            product: { id: 'product-info' },
          },
          sizesString: ['size'],
          sizes: [{ priceQuantity: 100, priceUnit: 'M' }],
          manufacturerName: 'manufacturer',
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
        product: { id: 'product-info' } as any,
      } as CreateJobItemModel);
    });

    it('should create a custom item with details from Luckins when ContentType is UK and region is UK', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.region$ = of('UK');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService);
      luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number' },
          sizesString: ['size'],
          sizes: [{ priceQuantity: 100, priceUnit: 'M' }],
          manufacturerName: 'manufacturer',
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
        product: undefined,
      } as CreateJobItemModel);
    });

    it('should create a custom item with details from Luckins when ContentType is Swiss and region is CH', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.Swiss);
      stateService.region$ = of('CH');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService);
      luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number' },
          sizesString: ['size'],
          sizes: [{ priceQuantity: 100, priceUnit: 'M' }],
          manufacturerName: 'manufacturer',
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
        materialName: undefined,
      } as any);
    });

    
    it(`should create a custom item with details from Topaz when ContentType is NA Electrical and region is US`, () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      stateService.region$ = of('US');

      const topazSearchService = TestBed.inject(TopazSearchService);
      topazSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
        of({
          fittingEntryID: '12344567',
          manufacturerName: 'test manufacturer',
          longDescription: 'Test description',
          size: 'No Size',
          usCatalogueNumber: '123446556',
          usPrice: 123.89,
          trimbleLabor: 1,
          measureType: 'Length',
          product: 'Test Type',
          pricePerUnit: '100',
        } as TopazItemViewModel)
      );
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createCustomItemFromCatalog('12344567', "orice");

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: 'Test description',
        size: 'No Size',
        shortDescription: 'Length',
        laborHours: 1,
        unitPrice: 123.89,
        fittingEntryId: '12344567',
        luckinsManufacturerName: 'test manufacturer',
        catalogueNumber: '123446556',
        catalog: Catalog.Topaz,
        product: 'Test Type',
        pricePerUnit: '100',
      } as CreateJobItemModel);
    });
  });

  describe('createNewCustomItem', () => {
    it('should create the item using the specified item details', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      stateService.region$ = of('US');

      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createNewCustomItem(<any>{ estimateId: 'estimate-id', itemName: 'custom-item', pricePerUnit: '100' });

      // Assert
      subject.createNewCustomItem({
        estimateId: 'estimate-id',
        itemName: 'custom-item',
        pricePerUnit: '100',
      } as CreateJobItemModel);

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        estimateId: 'estimate-id',
        itemName: 'custom-item',
        pricePerUnit: '100',
      } as CreateJobItemModel);
    });

    it('should create the item with a priceUnit value of "1" when no value is specified', () => {
      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.NAElectrical);
      stateService.region$ = of('US');

      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createNewCustomItem({ estimateId: 'estimate-id', itemName: 'custom-item' } as CreateJobItemModel);

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        estimateId: 'estimate-id',
        itemName: 'custom-item',
        pricePerUnit: '1',
      } as CreateJobItemModel);
    });
  });
});
