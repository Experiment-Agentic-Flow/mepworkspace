import { cold } from '@nrwl/angular/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY, of, Subject } from 'rxjs';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchComponent, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MockComponent } from 'ng-mocks';
import { TranslocoService } from '@ngneat/transloco';
import { EstimateLineItemHelper, EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/shared/ui';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

describe('TakeoffSearchComponent', () => {
  let component: TakeoffSearchComponent;
  let fixture: ComponentFixture<TakeoffSearchComponent>;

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
    sizeString: 'No Size',
    sizes: [],
    unitPrice: 1,
    quantity: 0,
    wbsMetadata: null,
    isAssembly: false,
  };

  const contentSearchServiceStub = {
    events: {
      get searchItemAdded$() {
        return EMPTY;
      },
    },
    options: {
      persistSearchState: false,
      actions: {
        addSearchItem: {},
      },
    },
    addSearchProviders() {},
    addSearchProvider() {},
  };
  const translocoServceStub = {
    translateObject() {},
    config: {
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const estimateTakeoffStateServiceStub = <any>{
    get contentViewType$() {
      return EMPTY;
    },
    get selectedEstimateId$() {
      return EMPTY;
    },
    get contentProviders$() {
      return of();
    },
    featureWBS$: of(false),
    customerWbsNodes$: of()
  };

  const estimateTakeoffFacadeStub = <any>{
    isAddTakeoffItemSliderOpened$: of(),
    getSelectedEstimateLineItem$: of(estimateLineItem),
    toggleAddTakeoffItemSlider() {},
    resetSelectedEstimateLineItem() {},
    createEstimateLineItem() {},
  };

  const estimateLineItemServiceStub = <any>{
    createEstimateLineItemFromCatalog() {},
  };
  
  const estimateLineItemHelperStub = <any>{
    addEstimateItem() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule.forRoot()],
      declarations: [
        TakeoffSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(TakeoffAddItemComponent),
      ],
      providers: [
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => estimateTakeoffStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: EstimateLineItemHelper, useFactory: () => estimateLineItemHelperStub}
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(
      of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ])
    );

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addSearchProviderSpy = spyOn(contentSearchService, 'addSearchProvider').and.callFake(() => {});

    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addSearchProviderSpy.calls.allArgs()).toEqual([
      <any>[{ providerKey: 'first' }],
      <any>[{ providerKey: 'second' }],
    ]);
  });

  it('should toggle the slider when an item is emitted from search', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const estimateTakeoffStateService = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffStateService, 'contentViewType$').and.returnValue(cold('a|', { a: 'UK' }));

    const facade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    facade.getSelectedEstimateLineItem$ = of(estimateLineItem);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    addItemSubject.next(estimateLineItem);
    fixture.detectChanges();

    expect(component.viewType$).toBeObservable(cold('a|', { a: 'UK' }));
    expect(toggleSpy).toHaveBeenCalled();
  });

  it('should close the slider when the form is submitted', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);
    const addEstimateItemSpy = spyOn(estimateLineItemHelper, 'addEstimateItem');

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    component.estimateLineItem = estimateLineItem;
    fixture.detectChanges();

    const node = <WbsNode>{ id: null, nodeName: 'newNode' };
    const eventOject = { estimateItem: estimateLineItem, node: node };

    component.onEstimateLineItemSubmitted(eventOject);

    expect(component.estimateLineItem).toEqual(estimateLineItem);
    expect(toggleSpy).toHaveBeenCalledWith(false);
    expect(addEstimateItemSpy).toHaveBeenCalledWith(estimateLineItem, node);
  });

  it('should close the slider when the form is canceled', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});
    const resetSpy = spyOn(estimateTakeoffFacade, 'resetSelectedEstimateLineItem').and.callFake(() => {});

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancelForm();

    expect(toggleSpy).toHaveBeenCalledWith(false);
    expect(resetSpy).toHaveBeenCalled();
  });

  it('should convert the item from search into an estimate line item', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const contentProviders = [
      {
        providerKey: 'estimatelineprovider',
        getContentDetails() {
          return EMPTY;
        },
      },
    ];
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();
    addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
    fixture.detectChanges();

    expect(createItemSpy).toHaveBeenCalledWith('1', 'estimate-1', contentProviders[0]);
  });

  it('should NOT update the estimateLineItem if there is no selectedEstimate', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const contentProviders = [
      {
        providerKey: 'estimatelineprovider',
        getContentDetails() {
          return EMPTY;
        },
      },
    ];
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const facade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    facade.getSelectedEstimateLineItem$ = of(undefined);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
    fixture.detectChanges();

    expect(component.estimateLineItem).not.toEqual(estimateLineItem);
  });

  it('should set alive to false when component is destroyed', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });

  it('should add selected button text for takeoff in content search', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>'add-takeoff-button';

    const contentSearchService = TestBed.inject(ContentSearchService) as ContentSearchService;
    contentSearchService.options.actions.addSearchItem = { text: '' };

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(contentSearchService.options.actions.addSearchItem.text).toEqual('add-takeoff-button');
  });

  it('should set wbsNodes$ with customerWbsNodes$ when featureWBS$ is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    stateService.customerWbsNodes$ = of(<WbsNode[]>{});

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.wbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>{});
  });

  it('should not set wbsNodes$ when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes$).not.toBeDefined();
  });
});
