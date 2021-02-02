import { EstimateLineItem } from './../../../../../data-access/src/lib/models/estimate-line-item';
import { WbsMetadata } from './../../../../../../wbs/data-access/src/lib/models/wbs-metadata';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ItemQuantityComponent, PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockPipe } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AddTakeoffItemComponent } from './add-takeoff-item.component';

describe('AddTakeoffItemComponent', () => {
  let component: AddTakeoffItemComponent;
  let fixture: ComponentFixture<AddTakeoffItemComponent>;

  const estimateLineItem: EstimateLineItem = {
    id: '',
    catalog: Catalog.Luckins,
    catalogNumber: '',
    discountMultiplier: 1,
    estimateId: '1',
    itemId: '1',
    itemDescription: 'Test description',
    itemType: 'Test Type',
    labor: 1,
    laborTotal: 0,
    manufacturer: 'test manufacturer',
    material: 'copper',
    netPrice: 0,
    priceTotal: 0,
    priceLaborUnit: 100,
    priceLaborUnitDisplayValue: '100',
    size: 'No Size',
    sizes: [],
    unitPrice: 1,
    quantity: 0,
    wbsMetadata: null
  };

  const contentSearchServiceStub = <any>{
    events: {
      get searchItemAdded$() {
        return EMPTY;
      },
    },
  };

  const estimateTakeoffStateServiceStub = <any>{
    get region$() {
      return EMPTY;
    },
    get selectedEstimateId$() {
      return EMPTY;
    },
  };

  const estimateTakeoffFacadeStub = <any>{
    isAddTakeoffItemSliderOpened$: of(),
    getSelectedEstimateLineItem$: of(estimateLineItem),
    toggleAddTakeoffItemSlider() {},
    resetSelectedEstimateLineItem() {},
  };

  const estimateLineItemServiceStub = <any>{
    createEstimateLineItemFromCatalog() {},
  };

  const translocoPipeStub = <any>{ transform() {} };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        AddTakeoffItemComponent,
        MockComponent(ItemQuantityComponent),
        MockComponent(PricingLaborComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => estimateTakeoffStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should toggle the slider when an item is emitted from search', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const estimateTakeoffStateService = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffStateService, 'region$').and.returnValue(of('UK'));

    const facade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    facade.getSelectedEstimateLineItem$ = of(estimateLineItem);

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    addItemSubject.next(estimateLineItem);
    fixture.detectChanges();

    expect(toggleSpy).toHaveBeenCalled();
    expect(component.region).toEqual('UK');
  });

  it("should update the price and labor when it's emited", () => {
    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: {
        price: 1,
      },
      labor: {
        labor: 1,
      },
      quantity: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    fixture.detectChanges();

    component.onQuantityEdited(1);

    expect(component.priceLaborQuantity.quantity).toEqual(1);
  });

  it('should close the slider when the form is submitted', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    component.estimateLineItem = estimateLineItem;
    fixture.detectChanges();

    component.onQuantitySubmitted(1);

    expect(component.estimateLineItem.quantity).toEqual(1);
    expect(toggleSpy).toHaveBeenCalledWith(false);
  });

  it('should close the slider when the form is canceled', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});
    const resetSpy = spyOn(estimateTakeoffFacade, 'resetSelectedEstimateLineItem').and.callFake(() => {});

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancelForm();

    expect(toggleSpy).toHaveBeenCalledWith(false);
    expect(resetSpy).toHaveBeenCalled();
  });

  it('should convert the item from search into an estimate line item', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));

    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    fixture.detectChanges();
    addItemSubject.next({ providerKey: '', data: { id: '1' } });
    fixture.detectChanges();

    expect(createItemSpy).toHaveBeenCalled();
  });

  it('should not update the estimateLineItem if there is no selectedEstimate', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));

    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});

    const facade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    facade.getSelectedEstimateLineItem$ = of(undefined);

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    addItemSubject.next({ providerKey: '', data: { id: '1' } });
    fixture.detectChanges();

    expect(createItemSpy).toHaveBeenCalled();
    expect(component.estimateLineItem).not.toEqual(estimateLineItem);
  });

  it('should set alive to false when component is destroyed', () => {
    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });
});
