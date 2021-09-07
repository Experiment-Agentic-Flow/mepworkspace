import { TestBed, waitForAsync } from '@angular/core/testing';
import { FavoritesTakeoffComponent } from './favorites-takeoff.component';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  Catalog,
  EstimateLineItem,
  WbsNode,
  EstimateLineItemCreationConfig,
} from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { using } from 'jasmine-test-cases';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { ManageExtendedWbsComponent, ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';

describe('FavoritesTakeoffComponent', () => {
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
    get favoritesContentProviders$() {
      return of();
    },
    get selectedDrawing$() {
      return of({});
    },
    featureWBS$: of(false),
    lastUsedNode$: EMPTY,
    customerWbsNodes$: of(),
    toggleManageWbsSlider() {},
    userId$: of(''),
    featureServerSideCalculations$: EMPTY,
  };

  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    isAddTakeoffItemSliderOpened$: EMPTY,
    selectedLineItem$: of(estimateLineItem),
    availableLineItemSizes$: EMPTY,
    isAssemblyDescriptionUniqueError$: EMPTY,
  });

  const estimateLineItemServiceStub = <any>{
    createEstimateLineItemFromCatalog() {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiEstimateTakeoffUiModule.forRoot(), TranslocoTestingModule],
        declarations: [
          FavoritesTakeoffComponent,
          MockComponent(ContentSearchComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(TakeoffAssemblyItemSearchComponent),
          MockComponent(ManageWorkBreakdownsComponent),
          MockComponent(ManageExtendedWbsComponent)
        ],
        providers: [
          { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
          { provide: StateService, useFactory: () => estimateTakeoffStateServiceStub },
          { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should configure content search with the content providers', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'favoritesContentProviders$').and.returnValue(
      of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ])
    );

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const contentSearchComponent = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);

    expect(contentSearchComponent.options.providers).toEqual(<any>[
      { providerKey: 'first' },
      { providerKey: 'second' },
    ]);
  });

  it('should set the view type to show appropriate fields on add item slider', () => {
    const estimateTakeoffStateService = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffStateService, 'contentViewType$').and.returnValue(of(ContentViewType.UK));

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.viewType).toEqual(ContentViewType.UK);
  });

  it('should close the slider when the form is canceled', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});
    const resetSpy = spyOn(estimateTakeoffFacade, 'clearSelectedLineItem').and.callFake(() => {});

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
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
        contentSearchConfig: <any>{},
      },
    ];
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

    const addItemSubject = new Subject();
    const options = new ContentSearchOptions();
    options.api = <any>{
      events: {
        searchItemAdded$: addItemSubject.asObservable(),
      },
    };

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const contentSearchComponent = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);
    contentSearchComponent.searchReady.emit(options);

    addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });

    const expectedCreationConfig: EstimateLineItemCreationConfig = {
      itemId: '1',
      estimateId: 'estimate-1',
      contentProvider: contentProviders[0],
      drawingId: 'estimate-1',
      drawingName: undefined
    };
    expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
  });

  [
    { selectedDrawing: null, expectedId: 'estimate42', expectedName: undefined },
    { selectedDrawing: { id: null, name: 'asdf' }, expectedId: 'estimate42', expectedName: 'asdf' },
    { selectedDrawing: { name: 'qwerty' }, expectedId: 'estimate42', expectedName: 'qwerty' },
  ]
  .forEach(({ selectedDrawing, expectedId, expectedName }) => {
    it('should set drawingId to the estimateId when converting item to line item and drawing info is missing', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const contentProviders = [
        {
          providerKey: 'estimatelineprovider',
          getContentDetails() {
            return EMPTY;
          },
          contentSearchConfig: <any>{},
        },
      ];
      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(expectedId));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));
      spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(selectedDrawing));
  
      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };
  
      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});
  
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();
  
      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);
  
      addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
  
      const expectedCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: expectedId,
        contentProvider: contentProviders[0],
        drawingId: expectedId,
        drawingName: expectedName
      };
      expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
    });
  });

  it('should not show assembly or item description duplicate error message while takeoff assembly', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'setIsAssemblyDescriptionUniqueError');
    spyOn(estimateTakeoffFacade, 'setIsLineItemDescriptionUniqueError');
    const stateService: StateService = TestBed.inject(StateService);
    const contentProviders = [
      {
        providerKey: 'assemblyItemProvider',
        getContentDetails() {
          return EMPTY;
        },
        contentSearchConfig: <any>{},
      },
    ];
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

    const addItemSubject = new Subject();
    const options = new ContentSearchOptions();
    options.api = <any>{
      events: {
        searchItemAdded$: addItemSubject.asObservable(),
      },
    };

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const contentSearchComponent = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);
    contentSearchComponent.searchReady.emit(options);

    addItemSubject.next({ providerKey: 'assemblyItemProvider', data: { id: '1' } });

    expect(estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError).toHaveBeenCalledWith(false);
    expect(estimateTakeoffFacade.setIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(false);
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

    const addItemSubject = new Subject();
    const options = new ContentSearchOptions();
    options.api = <any>{
      events: {
        searchItemAdded$: addItemSubject.asObservable(),
      },
    };

    const facade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    facade.selectedLineItem$ = of(undefined);

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const contentSearchComponent = fixture.debugElement
      .query(By.directive(ContentSearchComponent))
      .injector.get(ContentSearchComponent);
    contentSearchComponent.searchReady.emit(options);

    addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });

    expect(component.estimateLineItem).not.toEqual(estimateLineItem);
  });

  it('should set alive to false when component is destroyed', () => {
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });

  it('should add selected button text for takeoff in content search', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>'add-takeoff-button';

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('add-takeoff-button');
  });

  it('should set breadcrumbsEnabled to false for takeoff in content search', () => {
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.contentSearchOptions.breadcrumbsEnabled).toBeFalsy();
  });

  it('should busy the add takeoff panel after a line item is submitted', () => {
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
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

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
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

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes$).toBe(EMPTY);
  });

  it('onEstimateLineItemSubmitted() should call saveLineItem()', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};
    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onEstimateLineItemSubmitted(eventOject);

    expect(saveLineItemSpy).toHaveBeenCalledWith(eventOject.estimateItem, eventOject.node, true);
  });

  it('should set selectedWbsNode$ with lastUsedNode$ when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
    stateService.featureWBS$ = of(true);

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.selectedWbsNode$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(wbsNode);
  });

  it('should set selectedWbsNode$ to EMPTY when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedWbsNode$).toBe(EMPTY);
  });

  it('should update state when the takeoff quantity is updated by the user inputting a quantity', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const addTakeoffPanel = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    addTakeoffPanel.estimateLineItemQuantityChanged.emit(100);

    expect(estimateTakeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(100);
  });

  it('should set the top position and height of add takeoff item slider panel when the new application navigation is not enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(false);
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 143px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('95px');
  });

  it('should set the top position and height of add takeoff item slider panel when the new application navigation is enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 133px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('85px');
  });

  it('should call the state service when the description is changed', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'updateSelectedLineItemDescription');

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;

    component.onEstimateLineItemDescriptionChanged('New description');
    fixture.detectChanges();

    expect(estimateTakeoffFacade.updateSelectedLineItemDescription).toHaveBeenCalledWith('New description');
  });

  describe('Show add item slider', () => {
    it('should set add item slider open status as true when select the item from search results', () => {
      const stateService = TestBed.inject(StateService);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
      );
      spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider');

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);

      addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });

      expect(estimateTakeoffFacade.toggleAddTakeoffItemSlider).toHaveBeenCalledWith(true);
    });

    it('should show slider when select the item from search results', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isAddTakeoffItemSliderOpened$ = of(true);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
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
      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
      );

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);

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
      estimateTakeoffFacade.selectedLineItem$ = selectedEstimateSubject.asObservable();
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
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

  describe('getContentProvider', () => {
    const contentProviders = [
      { providerKey: 'assemblies', name: 'assemblies' },
      { providerKey: 'building-data', name: 'building-data' },
      { providerKey: 'item-library', name: 'item-library' },
      { providerKey: 'luckins-uk', name: 'luckins-uk' },
      { providerKey: 'luckins-igh', name: 'luckins-igh' },
      { providerKey: 'topaz-electrical-us', name: 'topaz-electrical-us' },
    ];

    using
      .cases(
        ['assemblies', Catalog.Assemblies],
        ['building-data', Catalog.BuildingData],
        ['item-library', Catalog.ItemLibrary],
        ['luckins-uk', Catalog.Luckins],
        ['luckins-igh', Catalog.LuckinsIGH],
        ['topaz-electrical-us', Catalog.TopazNaElectrical]
      )
      .it(
        'Should return the correct provider associated with the source Catalog if the provider key is Favorites and use the sourceId instead of the item id',
        (providerName: string, source: Catalog) => {
          const stateService: StateService = TestBed.inject(StateService);

          spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
          spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

          const addItemSubject = new Subject();
          const options = new ContentSearchOptions();
          options.api = <any>{
            events: {
              searchItemAdded$: addItemSubject.asObservable(),
            },
          };

          const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
          const createItemSpy = spyOn(
            estimateLineItemService,
            'createEstimateLineItemFromCatalog'
          ).and.callFake(() => {});

          const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
          fixture.detectChanges();

          const contentSearchComponent = fixture.debugElement
            .query(By.directive(ContentSearchComponent))
            .injector.get(ContentSearchComponent);
          contentSearchComponent.searchReady.emit(options);

          addItemSubject.next({
            providerKey: 'favorites',
            data: {
              source: source,
              sourceId: '123456',
            },
          });
          fixture.detectChanges();

          const expectedCreationConfig: EstimateLineItemCreationConfig = {
            itemId: '123456',
            estimateId: 'estimate-1',
            contentProvider: <any>{ providerKey: providerName, name: providerName },
            drawingId: 'estimate-1',
            drawingName: undefined
          };
          expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
        }
      );

    using
      .cases(
        ['assemblies', Catalog.Assemblies],
        ['building-data', Catalog.BuildingData],
        ['item-library', Catalog.ItemLibrary],
        ['luckins-uk', Catalog.Luckins],
        ['luckins-igh', Catalog.LuckinsIGH],
        ['topaz-electrical-us', Catalog.TopazNaElectrical]
      )
      .it(
        'Should return the correct provider associated with the the provider key if the providerkey is not favorites and use the item id',
        (providerKey: string) => {
          const stateService: StateService = TestBed.inject(StateService);
          const contentProviders = [
            {
              providerKey: 'estimatelineprovider',
              getContentDetails() {
                return EMPTY;
              },
              contentSearchConfig: <any>{},
            },
          ];
          spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
          spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

          const addItemSubject = new Subject();
          const options = new ContentSearchOptions();
          options.api = <any>{
            events: {
              searchItemAdded$: addItemSubject.asObservable(),
            },
          };

          const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
          const createItemSpy = spyOn(
            estimateLineItemService,
            'createEstimateLineItemFromCatalog'
          ).and.callFake(() => {});

          const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
          fixture.detectChanges();

          const contentSearchComponent = fixture.debugElement
            .query(By.directive(ContentSearchComponent))
            .injector.get(ContentSearchComponent);
          contentSearchComponent.searchReady.emit(options);

          addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
          fixture.detectChanges();

          const expectedCreationConfig: EstimateLineItemCreationConfig = {
            itemId: '1',
            estimateId: 'estimate-1',
            contentProvider: contentProviders[0],
            drawingId: 'estimate-1',
            drawingName: undefined
          };
          expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
        }
      );

    it('Should return topaz-electrical-ca provider for TopazNaElectrical', () => {
      const contentProviders = [
        { providerKey: 'assemblies', name: 'assemblies' },
        { providerKey: 'building-data', name: 'building-data' },
        { providerKey: 'item-library', name: 'item-library' },
        { providerKey: 'luckins-uk', name: 'luckins-uk' },
        { providerKey: 'luckins-igh', name: 'luckins-igh' },
        { providerKey: 'topaz-electrical-ca', name: 'topaz-electrical-ca' },
      ];

      const stateService: StateService = TestBed.inject(StateService);

      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);

      addItemSubject.next({
        providerKey: 'favorites',
        data: {
          source: Catalog.TopazNaElectrical,
          sourceId: '123456',
        },
      });
      fixture.detectChanges();
      const expectedCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '123456',
        estimateId: 'estimate-1',
        contentProvider: <any>{ providerKey: 'topaz-electrical-ca', name: 'topaz-electrical-ca' },
        drawingId: 'estimate-1',
        drawingName: undefined
      };
      expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
    });
  });

  using.cases([true, false]).it('should open or hide the manage wbs slider', (isOpened: boolean) => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.toggleManageWbsSlider(isOpened);

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
  });

  describe('Sizes', () => {
    it('should show sizes to choose one size for an item', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.sizes$ = of(['size 1', 'size 2']);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.sizes).toEqual(['size 1', 'size 2']);
    });

    it('onSizeChanged should call the estimateTakeoffFacade', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOn(takeoffFacade, 'setSelectedLineItemSize');

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSizeChanged('2');

      expect(takeoffFacade.setSelectedLineItemSize).toHaveBeenCalledWith('2');
    });
  });

  describe('onAssemblyItemChanged', () => {
    it('should update the assembly item quantity while changing quantity from assembly children component', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOn(estimateTakeoffFacade, 'updateAssemblyItem');
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      const assemblyTakeoffComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      assemblyTakeoffComponent.assemblyItemChanged.emit(<EstimateLineItem>{ id: '1', quantity: 1 });
      fixture.detectChanges();

      expect(estimateTakeoffFacade.updateAssemblyItem).toHaveBeenCalledWith({ id: '1', quantity: 1 });
    });
  });

  describe('onDeleteAssemblyItemClicked', () => {
    it('should delete the selected assembly item while click trash icon from assembly children grid', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOn(estimateTakeoffFacade, 'deleteAssemblyItem');
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      const assemblyTakeoffComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      assemblyTakeoffComponent.deleteAssemblyItemClicked.emit(<EstimateLineItem>{ id: '1' });
      fixture.detectChanges();

      expect(estimateTakeoffFacade.deleteAssemblyItem).toHaveBeenCalledWith({ id: '1' });
    });
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should show add item to assembly slider while click plus icon from assembly children grid', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      const assemblyTakeoffComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      assemblyTakeoffComponent.addAssemblyItemClicked.emit();
      fixture.detectChanges();

      const assemblyTakeoffItemSearch = fixture.debugElement
        .query(By.directive(TakeoffAssemblyItemSearchComponent))
        .injector.get(TakeoffAssemblyItemSearchComponent);
      expect(assemblyTakeoffItemSearch).toBeDefined();
    });
  });

  describe('closeAssemblyItemSearch', () => {
    it('should close add item to assembly slider while click close icon from slider', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.isAssemblyItemSearchActive = true;
      fixture.detectChanges();

      let assemblyTakeoffItemSearch: any = fixture.debugElement
        .query(By.directive(TakeoffAssemblyItemSearchComponent))
        .injector.get(TakeoffAssemblyItemSearchComponent);
      assemblyTakeoffItemSearch.closeAssemblyItemSearch.emit();
      fixture.detectChanges();

      assemblyTakeoffItemSearch = fixture.debugElement.query(By.directive(TakeoffAssemblyItemSearchComponent));
      expect(assemblyTakeoffItemSearch).toBeNull();
    });
  });

  describe('AssemblyDescriptionUniqueError', () => {
    it('should hide takeoff busy spinner when duplicate assembly description has occured', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const isAssemblyDescriptionUniqueErrorSource = new BehaviorSubject(false);
      estimateTakeoffFacade.isAssemblyDescriptionUniqueError$ = isAssemblyDescriptionUniqueErrorSource.asObservable();
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      
      fixture.componentInstance.isAddTakeoffBusy = true;
      fixture.detectChanges();

      isAssemblyDescriptionUniqueErrorSource.next(true);
      fixture.detectChanges();

      const assemblyTakeoffComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(assemblyTakeoffComponent.showBusy).toBeFalsy();
    });
  });
});
