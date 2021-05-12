import { TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY, of, Subject } from 'rxjs';
import { ContentSearchComponent, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MockComponent } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Catalog, EstimateLineItem, WbsNode, EstimateLineItemCreationConfig } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { using } from 'jasmine-test-cases';
import { PriceAndLaborService } from 'libs/hcui/estimate-takeoff/data-access/src/lib/services/price-and-labor.service';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';

describe('TakeoffSearchComponent', () => {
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
    addSearchProviders() { },
    addSearchProvider() { },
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
    lastUsedNode$: EMPTY,
    customerWbsNodes$: of(),
    addEstimateItem() {},
    toggleManageWbsSlider() {},
    userId$: of(''),
  };

  const estimateTakeoffFacadeStub = <any>{
    isAddTakeoffItemSliderOpened$: of(),
    selectedEstimateLineItem$: of(estimateLineItem),
    toggleAddTakeoffItemSlider() { },
    clearSelectedEstimateLineItem() { },
    createEstimateLineItem() { },
  };

  const estimateLineItemServiceStub = <any>{
    createEstimateLineItemFromCatalog() { },
  };

  const priceAndLaborServiceStub = <any>{
    calculateTotalPriceLabor(price: number, labor: number, quantity: number, priceLaborUnit: number) { },
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiEstimateTakeoffUiModule.forRoot(), TranslocoTestingModule],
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PriceAndLaborService, useFactory: ()=> priceAndLaborServiceStub }
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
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
    const addSearchProvidersSpy = spyOn(contentSearchService, 'addSearchProviders').and.callFake(() => { });

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    expect(addSearchProvidersSpy).toHaveBeenCalledWith([{ providerKey: 'first' }, { providerKey: 'second' }]);
  });

  it('should set the view type to show appropriate fields on add item slider', () => {
    const estimateTakeoffStateService = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffStateService, 'contentViewType$').and.returnValue(of(ContentViewType.UK));

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.viewType).toEqual(ContentViewType.UK);
  });

  it('should close the slider when the form is canceled', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => { });
    const resetSpy = spyOn(estimateTakeoffFacade, 'clearSelectedEstimateLineItem').and.callFake(() => { });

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
        contentSearchConfig: <any>{}
      },
    ];
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => { });

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();
    addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
    fixture.detectChanges();

    const expectedCreationConfig: EstimateLineItemCreationConfig = {
      itemId: '1',
      estimateId: 'estimate-1',
      contentProvider: contentProviders[0]
    }
    expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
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
    facade.selectedEstimateLineItem$ = of(undefined);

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
    fixture.detectChanges();

    expect(contentSearchService.options.actions.addSearchItem.text).toEqual('add-takeoff-button');
  });

  it('should busy the add takeoff panel after a line item is submitted', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    component.isAddTakeoffBusy = false;
    fixture.detectChanges();
    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};
    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    component.onEstimateLineItemSubmitted(eventOject);
    fixture.detectChanges();

    const addTakeoffPanel = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(addTakeoffPanel.showBusy).toBeTruthy();
  });

  it('should set wbsNodes$ with customerWbsNodes$ when featureWBS$ is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    stateService.lastUsedNode$ = of(null);
    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    stateService.customerWbsNodes$ = of(<WbsNode[]>[wbsNode]);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.wbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>[wbsNode]);
  });

  it('should set wbsNodes$ to EMPTY when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);
    stateService.lastUsedNode$ = of(null);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes$).toBe(EMPTY);
  });

  it('onEstimateLineItemSubmitted() should call addEstimateItem()', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const addEstimateItemSpy = spyOn(stateService, 'addEstimateItem');
    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};
    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onEstimateLineItemSubmitted(eventOject);

    expect(addEstimateItemSpy).toHaveBeenCalledWith(eventOject.estimateItem, eventOject.node);
  });

  it('should set selectedWbsNode$ with lastUsedNode$ when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' }
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
    stateService.featureWBS$ = of(true);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.selectedWbsNode$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(wbsNode);
  });

  it('should set selectedWbsNode$ to EMPTY when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedWbsNode$).toBe(EMPTY);
  });

  it('should update state when the takeoff quantity is updated by the user inputting a quantity', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.takeoffQuantityChanged = jasmine.createSpy('takeoffQuantityChanged');
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    const addTakeoffPanel = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    addTakeoffPanel.estimateLineItemQuantityChanged.emit(100);

    expect(estimateTakeoffFacade.takeoffQuantityChanged).toHaveBeenCalledWith(100);
  });

  it('should set the top position and height of add takeoff item slider panel', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 95px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('95px');
  });

  describe('Show add item slider', () => {
    it('should set add item slider open status as true when select the item from search results', () => {
      const stateService = TestBed.inject(StateService);
      const contentSearchService = TestBed.inject(ContentSearchService);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const addItemSubject = new Subject();

      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
      );
      spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());
      spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider');

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });
      fixture.detectChanges();

      expect(estimateTakeoffFacade.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(true);
    });

    it('should show slider when select the item from search results', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isAddTakeoffItemSliderOpened$ = of(true);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(takeoffAddItemComponent.isSliderOpened).toEqual(true);
    });
  });

  describe('Add item slider busy spinner', () => {
    it('should show busy spinner still get details of selected search result', () => {
      const stateService = TestBed.inject(StateService);
      const contentSearchService = TestBed.inject(ContentSearchService);
      const addItemSubject = new Subject();

      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
      );
      spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(takeoffAddItemComponent.showBusy).toEqual(true);
    });

    it('should not show busy spinner after getting details of selected search result', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const selectedEstimateSubject = new Subject<EstimateLineItem>();
      estimateTakeoffFacade.selectedEstimateLineItem$ = selectedEstimateSubject.asObservable();
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      component.isAddTakeoffBusy = true;
      fixture.detectChanges();

      selectedEstimateSubject.next(<any>{ itemId: 'itemId-1' });
      fixture.detectChanges();

      const addTakeoffPanel = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(addTakeoffPanel.showBusy).toBeFalsy();
    });
  });

  using
  .cases([true, false])
  .it(
    "should open or hide the manage wbs slider",
    (isOpened: boolean) => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.toggleManageWbsSlider(isOpened);

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
      }
  );

  it('should call calculateTotalPriceLabor from PriceAndLaborService and set priceTotal and laborTotal for estimateLineItem', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity: PriceLaborQuantity = {
      price: { price: 10 },
      labor: { labor: 20 },
      quantity: 5,
      priceLaborUnit: 2,
    };
    const priceAndLaborService: PriceAndLaborService = TestBed.inject(PriceAndLaborService);
    const calculateTotalPriceLaborSpy = spyOn(priceAndLaborService, 'calculateTotalPriceLabor').and.returnValue(
      of({ totalPrice: 25, totalLabor: 50 })
    );
    component.estimateLineItem = estimateLineItem;

    component.calculatePriceLaborTotal(priceLaborQuantity);

    expect(calculateTotalPriceLaborSpy).toHaveBeenCalledWith(
      priceLaborQuantity.price.price,
      priceLaborQuantity.labor.labor,
      priceLaborQuantity.quantity,
      priceLaborQuantity.priceLaborUnit
    );
    expect(component.estimateLineItem.priceTotal).toEqual(25);
    expect(component.estimateLineItem.laborTotal).toEqual(50);
  });
});
