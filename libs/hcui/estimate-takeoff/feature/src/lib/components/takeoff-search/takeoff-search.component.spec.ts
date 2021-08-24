import { TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY, of, ReplaySubject, Subject } from 'rxjs';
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
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';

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
    toggleManageWbsSlider() {},
    userId$: of(''),
    featureServerSideCalculations$: EMPTY,
    featureCustomizeAssembly$: EMPTY,
    get selectedDrawing$() {
      return EMPTY;
    },
    featureNewApplicationNavigation$: EMPTY,
  };

  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    isAddTakeoffItemSliderOpened$: EMPTY,
    selectedLineItem$: of(estimateLineItem),
    isAssemblyDescriptionUniqueError$: of(false),
  });

  const estimateLineItemServiceStub = <any>{
    createEstimateLineItemFromCatalog() {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiEstimateTakeoffUiModule.forRoot(), TranslocoTestingModule],
        declarations: [
          TakeoffSearchComponent,
          MockComponent(ContentSearchComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(TakeoffAssemblyItemSearchComponent),
          MockComponent(ManageWorkBreakdownsComponent),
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

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.viewType).toEqual(ContentViewType.UK);
  });

  describe('Take off add item on open change', () => {
    it('should open the panel if isOpen is true', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      //fixture.detectChanges();

      component.onTakeoffAddItemOpenChange(true);
      fixture.detectChanges();

      expect(component.showAddTakeoffPanel$.value).toBe(true);
    });

    it('should close the add takeoff panel and clear search results if isOpen is false', () => {
      const stateService = TestBed.inject(StateService);
      const options = new ContentSearchOptions();
      options.api = <any>{
        clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
      };

      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
      );
      spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(undefined));    

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      component.contentSearchOptions = options;
      //fixture.detectChanges();

      component.onTakeoffAddItemOpenChange(false);
      fixture.detectChanges();

      expect(options.api.clearSelectedResults).toHaveBeenCalled();
      expect(component.showAddTakeoffPanel$.value).toBe(false);
    });
  });

  // it('should close the slider when the form is canceled', () => {
  //   // const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //   // const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});
  //   // const resetSpy = spyOn(estimateTakeoffFacade, 'clearSelectedLineItem').and.callFake(() => {});
  //   // const clearError = spyOn(estimateTakeoffFacadeStub, 'setIsAssemblyDescriptionUniqueError').and.callFake(() => {});

  //   // const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   // const component = fixture.componentInstance;
  //   // fixture.detectChanges();

  //   // component.onCancelForm();

  //   // expect(toggleSpy).toHaveBeenCalledWith(false);
  //   // expect(resetSpy).toHaveBeenCalled();
  //   // expect(clearError).toHaveBeenCalled();
  // });

  // it('should convert the item from search into an estimate line item', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   const contentProviders = [
  //     {
  //       providerKey: 'estimatelineprovider',
  //       getContentDetails() {
  //         return EMPTY;
  //       },
  //       contentSearchConfig: <any>{},
  //     },
  //   ];
  //   spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
  //   spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));
  //   spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(undefined));

  //   const addItemSubject = new Subject();
  //   const options = new ContentSearchOptions();
  //   options.api = <any>{
  //     events: {
  //       searchItemAdded$: addItemSubject.asObservable(),
  //     },
  //   };

  //   const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
  //   const createItemSpy = spyOn(estimateLineItemService, 'createEstimateLineItemFromCatalog').and.callFake(() => {});

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   fixture.detectChanges();

  //   const contentSearchComponent = fixture.debugElement
  //     .query(By.directive(ContentSearchComponent))
  //     .injector.get(ContentSearchComponent);
  //   contentSearchComponent.searchReady.emit(options);

  //   addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
  //   fixture.detectChanges();

  //   const expectedCreationConfig: EstimateLineItemCreationConfig = {
  //     itemId: '1',
  //     estimateId: 'estimate-1',
  //     contentProvider: contentProviders[0],
  //     drawingId: 'estimate-1',
  //     drawingName: undefined,
  //   };
  //   expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
  // });

  // it('should not show assembly or item description duplicate error message while takeoff assembly', () => {
  //   const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //   spyOn(estimateTakeoffFacade, 'setIsAssemblyDescriptionUniqueError');
  //   spyOn(estimateTakeoffFacade, 'setIsLineItemDescriptionUniqueError');
  //   const stateService: StateService = TestBed.inject(StateService);
  //   const contentProviders = [
  //     {
  //       providerKey: 'assemblyItemProvider',
  //       getContentDetails() {
  //         return EMPTY;
  //       },
  //       contentSearchConfig: <any>{},
  //     },
  //   ];
  //   spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
  //   spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));
  //   spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(undefined));

  //   const addItemSubject = new Subject();
  //   const options = new ContentSearchOptions();
  //   options.api = <any>{
  //     events: {
  //       searchItemAdded$: addItemSubject.asObservable(),
  //     },
  //   };

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   fixture.detectChanges();

  //   const contentSearchComponent = fixture.debugElement
  //     .query(By.directive(ContentSearchComponent))
  //     .injector.get(ContentSearchComponent);
  //   contentSearchComponent.searchReady.emit(options);
  //   fixture.detectChanges();

  //   addItemSubject.next({ providerKey: 'assemblyItemProvider', data: { id: '1' } });

  //   expect(estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError).toHaveBeenCalledWith(false);
  //   expect(estimateTakeoffFacade.setIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(false);
  // });

  // it('should NOT update the estimateLineItem if there is no selectedEstimate', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   const contentProviders = [
  //     {
  //       providerKey: 'estimatelineprovider',
  //       getContentDetails() {
  //         return EMPTY;
  //       },
  //     },
  //   ];
  //   spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('estimate-1'));
  //   spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(contentProviders));

  //   const addItemSubject = new Subject();
  //   const options = new ContentSearchOptions();
  //   options.api = <any>{
  //     events: {
  //       searchItemAdded$: addItemSubject.asObservable(),
  //     },
  //   };

  //   const facade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //   facade.selectedLineItem$ = of(undefined);

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   const contentSearchComponent = fixture.debugElement
  //     .query(By.directive(ContentSearchComponent))
  //     .injector.get(ContentSearchComponent);
  //   contentSearchComponent.searchReady.emit(options);

  //   addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
  //   fixture.detectChanges();

  //   expect(component.estimateLineItem).not.toEqual(estimateLineItem);
  // });

  it('should set alive to false when component is destroyed', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });

  // it('should add selected button text for takeoff in content search', () => {
  //   const translocoService = TestBed.inject(TranslocoService);
  //   translocoService.translateObject = () => <any>'add-takeoff-button';

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   fixture.detectChanges();

  //   const contentSearchComponent = fixture.debugElement
  //     .query(By.directive(ContentSearchComponent))
  //     .injector.get(ContentSearchComponent);

  //   expect(contentSearchComponent.options.actions.addSearchItem.text).toEqual('add-takeoff-button');
  // });

  // it('should busy the add takeoff panel after a line item is submitted', () => {
  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   component.isAddTakeoffBusy = false;
  //   fixture.detectChanges();
  //   const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
  //   const estimateItem = <EstimateLineItem>{};
  //   const eventOject = { estimateItem: estimateItem, node: selectedNode };

  //   component.onEstimateLineItemSubmitted(eventOject);
  //   fixture.detectChanges();

  //   const addTakeoffPanel = fixture.debugElement
  //     .query(By.directive(TakeoffAddItemComponent))
  //     .injector.get(TakeoffAddItemComponent);

  //   expect(addTakeoffPanel.showBusy).toBeTruthy();
  // });

  // it('should set wbsNodes$ with customerWbsNodes$ when featureWBS$ is true', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   stateService.featureWBS$ = of(true);
  //   stateService.lastUsedNode$ = of(null);
  //   const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
  //   stateService.customerWbsNodes$ = of(<WbsNode[]>[wbsNode]);

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   const emit = [];
  //   component.wbsNodes$.subscribe((result) => emit.push(result));

  //   expect(emit[0]).toEqual(<WbsNode[]>[wbsNode]);
  // });

  // it('should set wbsNodes$ to EMPTY when featureWBS$ is false', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   stateService.featureWBS$ = of(false);
  //   stateService.lastUsedNode$ = of(null);

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   expect(component.wbsNodes$).toBe(EMPTY);
  // });

  // it('onEstimateLineItemSubmitted() should call saveLineItem()', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   stateService.featureWBS$ = of(true);
  //   const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //   const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');
  //   const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
  //   const estimateItem = <EstimateLineItem>{};
  //   const eventOject = { estimateItem: estimateItem, node: selectedNode };

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   component.onEstimateLineItemSubmitted(eventOject);

  //   expect(saveLineItemSpy).toHaveBeenCalledWith(eventOject.estimateItem, eventOject.node, true);
  // });

  // it('should set selectedWbsNode$ with lastUsedNode$ when featureWBS is true', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
  //   stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
  //   stateService.featureWBS$ = of(true);

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   const emit = [];
  //   component.selectedWbsNode$.subscribe((result) => emit.push(result));

  //   expect(emit[0]).toEqual(wbsNode);
  // });

  // it('should set selectedWbsNode$ to EMPTY when featureWBS$ is false', () => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   stateService.featureWBS$ = of(false);

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   expect(component.selectedWbsNode$).toBe(EMPTY);
  // });

  // it('should update state when the takeoff quantity is updated by the user inputting a quantity', () => {
  //   const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //   estimateTakeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');
  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   fixture.detectChanges();

  //   const addTakeoffPanel = fixture.debugElement
  //     .query(By.directive(TakeoffAddItemComponent))
  //     .injector.get(TakeoffAddItemComponent);

  //   addTakeoffPanel.estimateLineItemQuantityChanged.emit(100);

  //   expect(estimateTakeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(100);
  // });

  it('should set the top position and height of add takeoff item slider panel when the new application navigation is not enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(false);
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 133px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('85px');
  });

  describe('Show add item slider', () => {
    it('should set add item slider open status as true when select the item from search results', () => {
      const stateService = TestBed.inject(StateService);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };

      spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
      );
      spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(undefined));
      spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider');

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);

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

  // describe('Add item slider busy spinner', () => {
  //   it('should show busy spinner still get details of selected search result', () => {
  //     const stateService = TestBed.inject(StateService);
  //     const addItemSubject = new Subject();
  //     const options = new ContentSearchOptions();
  //     options.api = <any>{
  //       events: {
  //         searchItemAdded$: addItemSubject.asObservable(),
  //       },
  //     };

  //     spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
  //     spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(<Drawing>{}));
  //     spyOnProperty(stateService, 'contentProviders$').and.returnValue(
  //       of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
  //     );

  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     fixture.detectChanges();

  //     const contentSearchComponent = fixture.debugElement
  //       .query(By.directive(ContentSearchComponent))
  //       .injector.get(ContentSearchComponent);
  //     contentSearchComponent.searchReady.emit(options);

  //     addItemSubject.next({ providerKey: 'key-2', data: { id: 'id-2' } });
  //     fixture.detectChanges();

  //     const takeoffAddItemComponent = fixture.debugElement
  //       .query(By.directive(TakeoffAddItemComponent))
  //       .injector.get(TakeoffAddItemComponent);

  //     expect(takeoffAddItemComponent.showBusy).toEqual(true);
  //   });

  //   it('should not show busy spinner after getting details of selected search result', () => {
  //     const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //     const selectedEstimateSubject = new Subject<EstimateLineItem>();
  //     estimateTakeoffFacade.selectedLineItem$ = selectedEstimateSubject.asObservable();
  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     const component = fixture.componentInstance;
  //     component.isAddTakeoffBusy = true;
  //     fixture.detectChanges();

  //     selectedEstimateSubject.next(<any>{ itemId: 'itemId-1' });
  //     fixture.detectChanges();

  //     const addTakeoffPanel = fixture.debugElement
  //       .query(By.directive(TakeoffAddItemComponent))
  //       .injector.get(TakeoffAddItemComponent);

  //     expect(addTakeoffPanel.showBusy).toBeFalsy();
  //   });

  //   it('should hide busy spinner if there is an assembly description is unique error', () => {
  //     const isUnique = new Subject<boolean>();
  //     const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //     estimateTakeoffFacade.isAssemblyDescriptionUniqueError$ = isUnique.asObservable();
  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     const component = fixture.componentInstance;
  //     fixture.detectChanges();

  //     component.isAddTakeoffBusy = true;
  //     fixture.detectChanges();

  //     isUnique.next(true);
  //     fixture.detectChanges();

  //     const addTakeoffPanel = fixture.debugElement
  //       .query(By.directive(TakeoffAddItemComponent))
  //       .injector.get(TakeoffAddItemComponent);

  //     expect(addTakeoffPanel.showBusy).toEqual(false);
  //   });

  //   it('should not hide busy spinner if it is a unique assembly description', () => {
  //     const isUnique = new Subject<boolean>();
  //     const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //     estimateTakeoffFacade.isAssemblyDescriptionUniqueError$ = isUnique.asObservable();
  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     const component = fixture.componentInstance;
  //     fixture.detectChanges();

  //     component.isAddTakeoffBusy = true;
  //     fixture.detectChanges();

  //     isUnique.next(false);
  //     fixture.detectChanges();

  //     const addTakeoffPanel = fixture.debugElement
  //       .query(By.directive(TakeoffAddItemComponent))
  //       .injector.get(TakeoffAddItemComponent);

  //     expect(addTakeoffPanel.showBusy).toEqual(true);
  //   });
  // });

  // using.cases([true, false]).it('should open or hide the manage wbs slider', (isOpened: boolean) => {
  //   const stateService: StateService = TestBed.inject(StateService);
  //   const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;
  //   fixture.detectChanges();

  //   component.toggleManageWbsSlider(isOpened);

  //   expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
  // });

  // describe('Sizes', () => {
  //   it('should show sizes to choose one size for an item', () => {
  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     fixture.componentInstance.sizes$ = of(['size 1', 'size 2']);
  //     fixture.detectChanges();

  //     const takeoffAddItemComponent = fixture.debugElement
  //       .query(By.directive(TakeoffAddItemComponent))
  //       .injector.get(TakeoffAddItemComponent);

  //     expect(takeoffAddItemComponent.sizes).toEqual(['size 1', 'size 2']);
  //   });

  //   it('should set size details for a selected estimate line item', () => {
  //     const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //     spyOn(estimateTakeoffFacade, 'setSelectedLineItemSize');
  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     fixture.detectChanges();

  //     const takeoffAddItemComponent = fixture.debugElement
  //       .query(By.directive(TakeoffAddItemComponent))
  //       .injector.get(TakeoffAddItemComponent);
  //     takeoffAddItemComponent.sizeChanged.emit('size 1');

  //     expect(estimateTakeoffFacade.setSelectedLineItemSize).toHaveBeenCalledWith('size 1');
  //   });
  // });

  // describe('AssemblyItems Changed', () => {
  //   it('should call the updateAssemblyItem of facade  with assmbly items changed', () => {
  //     const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //     estimateTakeoffFacade.updateAssemblyItem = jasmine.createSpy('updateAssemblyItem');

  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     const component = fixture.componentInstance;

  //     const assemblyItem = { id: '1', quantity: 2 } as EstimateLineItem;

  //     component.onAssemblyItemChanged(assemblyItem);
  //     fixture.detectChanges();

  //     expect(estimateTakeoffFacade.updateAssemblyItem).toHaveBeenCalledWith(assemblyItem);
  //   });
  // });

  // describe('Delete Assembly Item', () => {
  //   it('should call the deleteAssemblyItem of facade  with assmbly item deleted', () => {
  //     const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //     estimateTakeoffFacade.deleteAssemblyItem = jasmine.createSpy('deleteAssemblyItem');

  //     const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //     const component = fixture.componentInstance;

  //     const assemblyItemDeleted = { id: '1', quantity: 2 } as EstimateLineItem;

  //     component.onDeleteAssemblyItemClicked(assemblyItemDeleted);
  //     fixture.detectChanges();

  //     expect(estimateTakeoffFacade.deleteAssemblyItem).toHaveBeenCalledWith(assemblyItemDeleted);
  //   });
  // });

  describe('Add Assembly Item', () => {
    it('should display the assembly item search when the add assembly options was selected', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffAddItem = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItem.addAssemblyItemClicked.emit();
      fixture.detectChanges();

      const assemblyItemSearch = fixture.debugElement
        .query(By.directive(TakeoffAssemblyItemSearchComponent))
        .injector.get(TakeoffAssemblyItemSearchComponent);

      expect(assemblyItemSearch).toBeDefined();
    });

    it('should NOT display the assembly item search when the add assembly options has NOT been selected', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      const assemblyItemSearch = fixture.debugElement.query(By.directive(TakeoffAssemblyItemSearchComponent));

      expect(assemblyItemSearch).toBeNull();
    });

    // it('should stop displaying the assembly item search when the search is closed', () => {
    //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
    //   const component = fixture.componentInstance;
    //   component.isAssemblyItemSearchActive = true;
    //   fixture.detectChanges();

    //   let assemblyItemSearch = fixture.debugElement
    //     .query(By.directive(TakeoffAssemblyItemSearchComponent))
    //     .injector.get(TakeoffAssemblyItemSearchComponent);
    //   assemblyItemSearch.closeAssemblyItemSearch.emit();
    //   fixture.detectChanges();

    //   assemblyItemSearch = <any>fixture.debugElement.query(By.directive(TakeoffAssemblyItemSearchComponent));

    //   expect(assemblyItemSearch).toBeNull();
    // });
  });

  // it('should call the state service when the description is changed', () => {
  //   const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
  //   spyOn(estimateTakeoffFacade, 'updateSelectedLineItemDescription');

  //   const fixture = TestBed.createComponent(TakeoffSearchComponent);
  //   const component = fixture.componentInstance;

  //   component.onEstimateLineItemDescriptionChanged('New description');
  //   fixture.detectChanges();

  //   expect(estimateTakeoffFacade.updateSelectedLineItemDescription).toHaveBeenCalledWith('New description');
  // });

  it('should call createEstimateLineItemFromCatalog with activeDrawing details', () => {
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
    const drawing: Drawing = <any>{
      id: 'id',
      name: 'name',
    };
    spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(drawing));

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

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
      drawingId: drawing.id,
      drawingName: drawing.name,
    };
    expect(createItemSpy).toHaveBeenCalledWith(expectedCreationConfig);
  });

  it('should clear the selected results after the item has been taken off', () => {
    const stateService = TestBed.inject(StateService);
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const options = new ContentSearchOptions();
    options.api = <any>{
      clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
    };

    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('Estimate_Id'));
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(
      of([{ providerKey: 'key-1' }, { providerKey: 'key-2' }])
    );
    spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(undefined));
    const sliderSubject = new ReplaySubject<boolean>(1);
    estimateTakeoffFacade.isAddTakeoffItemSliderOpened$ = sliderSubject.asObservable();

    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    component.contentSearchOptions = options;
    fixture.detectChanges();

    sliderSubject.next(true);
    sliderSubject.next(false);

    expect(options.api.clearSelectedResults).toHaveBeenCalled();
  });
});
