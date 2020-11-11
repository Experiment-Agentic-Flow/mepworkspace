import { TestBed } from "@angular/core/testing";
import { CreateCustomItemService } from "./create-custom-item.service";
import { StateService } from "../application-services/state.service";
import { LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";
import { of, EMPTY } from "rxjs";
import { using } from 'jasmine-test-cases';
import { PicklistsFacade } from "@hcworkspace/hcui/picklist/data-access";
import { TopazSearchService } from "@hcworkspace/shared/content-providers/topaz/data-access";
import { EstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { Catalog } from "@hcworkspace/data-models/estimate-models";

describe('CreateCustomItemService', () => {
  beforeEach(() => {
    const takeoffStateService = {};
    const picklistFacadeStub = {};
    const luckinsSearchServiceStub = {};
    const topazSearchServiceStub = {};
    const estimatesFacadeStub = {};

    TestBed.configureTestingModule({
      providers: [
        CreateCustomItemService,
        { provide: StateService, useFactory: () => takeoffStateService },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CreateCustomItemService);
    expect(subject).toBeTruthy();
  });

  describe('createCustomItemFromCatalog', () => {
    it('should create a custom item for building data using the specified id when content is non eu and industry is not electrical', () => {
      const stateService = TestBed.inject(StateService) as StateService;
      stateService.isUkLicense$ = of(false);
      stateService.isCHLicense$ = of(false);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimates$ = of(<any>{ industry: 'not electrical' });

      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewBDItem = jasmine.createSpy('createNewBDItem');
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createCustomItemFromCatalog('building-data-id');

      // Assert
      expect(picklistFacade.createNewBDItem).toHaveBeenCalledWith('building-data-id');
    });

    it('should create a new Job item using the topaz item details when the content is not eu and the industry is Electrical', () => {
      const stateService = TestBed.inject(StateService) as StateService;
      stateService.isUkLicense$ = of(false);
      stateService.isCHLicense$ = of(false);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimates$ = of(<any>{ industry: 'Electrical' });

      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const topazSearchService = TestBed.inject(TopazSearchService);
      topazSearchService.getItemDetails = jasmine.createSpy('injectItemDetails').and.returnValue(of(<any>{
        fittingEntryID: '12344567',
        manufacturerName: "test manufacturer",
        longDescription: "Test description",
        size: "No Size",
        usCatalogueNumber: "123446556",
        usPrice: "123.89",
        trimbleLabor: "test labor",
        measureType: "Length",
        product: "Test Type",
        pricePerUnit: "100"
      }));
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createCustomItemFromCatalog('12344567');

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: "Test description",
        size: "No Size",
        shortDescription: 'Length',
        laborHours:"test labor",
        unitPrice:"123.89",
        fittingEntryId: '12344567',
        luckinsManufacturerName: 'test manufacturer',
        catalogueNumber: "123446556",
        catalog: Catalog.Topaz,
        product: "Test Type",
        pricePerUnit: "100"
      });
    });

    using
    .cases(
      [true, false],
      [false, true]
    )
    .it(
      'should lookup additional item details from Luckins when the content is UK or CH',
      (isUkLicese: boolean, isCHLicense: boolean) => {
        const stateService = TestBed.inject(StateService) as StateService;
        stateService.isUkLicense$ = of(isUkLicese);
        stateService.isCHLicense$ = of(isCHLicense);


        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimates$ = of(<any>{ industry: 'Electrical' });

        const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
        luckinsSearchService.getItemDetails = jasmine.createSpy('injectItemDetails').and.returnValue(EMPTY);

        const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

        // Act
        subject.createCustomItemFromCatalog('luckins-id');

        // Assert
        expect(luckinsSearchService.getItemDetails).toHaveBeenCalledWith('luckins-id');
      });

    it('should create a custom item using the Luckins item details when the content is UK', () => {
      const stateService = TestBed.inject(StateService) as StateService;
      stateService.isUkLicense$ = of(true);
      stateService.isCHLicense$ = of(false);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimates$ = of(<any>{ industry: 'Electrical' });

      const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

      const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
      luckinsSearchService.getItemDetails = jasmine.createSpy('injectItemDetails').and.returnValue(
        of({
          tsiItemCode: 'item-code',
          basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number', product: 'product' },
          sizesString: ['size'],
          sizes: [{
            priceQuantity: 100
          }],
          manufacturerName: 'manufacturer'
        })
      );
      const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

      // Act
      subject.createCustomItemFromCatalog('luckins-id');

      // Assert
      expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
        itemName: 'luckins-item-description',
        size: 'size',
        shortDescription: undefined,
        pricePerUnit: '100',
        fittingEntryId: 'item-code',
        luckinsManufacturerName: 'manufacturer',
        catalogueNumber: 'cat-number',
        product: 'product'
      });
    });

  it('should create a custom item using the Luckins item details when the content is CH', () => {
    const stateService = TestBed.inject(StateService) as StateService;
    stateService.isUkLicense$ = of(false);
    stateService.isCHLicense$ = of(true);

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimates$ = of(<any>{ industry: 'Electrical' });

    const picklistFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
    picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

    const luckinsSearchService = TestBed.inject(LuckinsSearchService) as LuckinsSearchService;
    luckinsSearchService.getItemDetails = jasmine.createSpy('injectItemDetails').and.returnValue(
      of({
        tsiItemCode: 'item-code',
        basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number' },
        sizesString: ['size'],
        sizes: [{
          priceQuantity: 100
        }],
        manufacturerName: 'manufacturer'
      })
    );
    const subject = TestBed.inject(CreateCustomItemService) as CreateCustomItemService;

    // Act
    subject.createCustomItemFromCatalog('luckins-id');

    // Assert
    expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
      itemName: 'luckins-item-description',
      size: 'size',
      shortDescription: undefined,
      pricePerUnit: '100',
      fittingEntryId: 'item-code',
      luckinsManufacturerName: 'manufacturer',
      catalogueNumber: 'cat-number'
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
