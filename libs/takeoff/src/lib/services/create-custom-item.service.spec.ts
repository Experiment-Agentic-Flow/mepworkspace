import { TestBed } from "@angular/core/testing";
import { CreateCustomItemService } from "./create-custom-item.service";
import { StateService } from "../application-services/state.service";
import { LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";
import { of, EMPTY } from "rxjs";
import { PicklistsFacade } from "@hcworkspace/hcui/picklist/data-access";

describe('CreateCustomItemService', () => {
  beforeEach(() => {
    const takeoffStateService = {};
    const picklistFacadeStub = {};
    const luckinsSearchServiceStub = {};

    TestBed.configureTestingModule({
      providers: [
        CreateCustomItemService,
        { provide: StateService, useFactory: () => takeoffStateService },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(CreateCustomItemService);
    expect(subject).toBeTruthy();
  });

  it('should create a custom item for building data using the specified id when content is non eu', () => {
    const stateService = TestBed.get(StateService) as StateService;
    stateService.isEUContent$ = of(false);
    
    const picklistFacade = TestBed.get(PicklistsFacade) as PicklistsFacade;
    picklistFacade.createNewBDItem = jasmine.createSpy('createNewBDItem');
    const subject = TestBed.get(CreateCustomItemService) as CreateCustomItemService;

    // Act
    subject.createCustomItemFromCatalog('building-data-id');

    // Assert
    expect(picklistFacade.createNewBDItem).toHaveBeenCalledWith('building-data-id');
  });

  it('should lookup additional item details from Luckins when the content is eu', () => {
    const stateService = TestBed.get(StateService) as StateService;
    stateService.isEUContent$ = of(true);
    
    const luckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
    luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(EMPTY);
    const subject = TestBed.get(CreateCustomItemService) as CreateCustomItemService;
    
    // Act
    subject.createCustomItemFromCatalog('luckins-id');

    // Assert
    expect(luckinsSearchService.getItemDetails).toHaveBeenCalledWith('luckins-id');
  });

  it('should create a custom item using the Luckins item details when the content is eu', () => {
    const stateService = TestBed.get(StateService) as StateService;
    stateService.isEUContent$ = of(true);
    
    const picklistFacade = TestBed.get(PicklistsFacade) as PicklistsFacade;
    picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');

    const luckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
    luckinsSearchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of({ 
      tsiItemCode: 'item-code',
      basicDetails: { shortDescription: 'luckins-item-description', catalogueNumber: 'cat-number' },
      sizesString: ['size'],
      sizes: [],
      manufacturerName: 'manufacturer'
    }));
    const subject = TestBed.get(CreateCustomItemService) as CreateCustomItemService;
    
    // Act
    subject.createCustomItemFromCatalog('luckins-id');

    // Assert
    expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith({
      itemName: 'luckins-item-description',
      size: 'size',
      shortDescription: undefined,
      laborHours: undefined,
      unitPrice: undefined,
      fittingEntryId: 'item-code',
      luckinsManufacturerName: 'manufacturer',
      catalogueNumber: 'cat-number'
    });
  });

  it('should create a new custom item using the specified item details', () => {
    const picklistFacade = TestBed.get(PicklistsFacade) as PicklistsFacade;
    picklistFacade.createNewJobItem = jasmine.createSpy('createNewJobItem');
    const subject = TestBed.get(CreateCustomItemService) as CreateCustomItemService;

    // Act
    subject.createNewCustomItem(<any>{ estimateId: 'estimate-id', itemName: 'custom-item'});

    // Assert
    expect(picklistFacade.createNewJobItem).toHaveBeenCalledWith(<any>{ estimateId: 'estimate-id', itemName: 'custom-item'});
  });
});