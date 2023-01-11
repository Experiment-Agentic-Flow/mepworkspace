import { TestBed, waitForAsync } from '@angular/core/testing';
import { FavoritesTakeoffComponent } from './favorites-takeoff.component';
import { EMPTY, of, Subject } from 'rxjs';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffAddItemComponent } from '../takeoff-add-item/takeoff-add-item.component';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { By } from '@angular/platform-browser';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { using } from 'jasmine-test-cases';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { ManageExtendedWbsComponent } from '@hcworkspace/hcui/wbs/feature';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { StateService } from '../../application-services/state.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';
import { TakeoffAddAssemblyComponent } from '../takeoff-add-assembly/takeoff-add-assembly.component';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('FavoritesTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const takeoffContentServiceStub = MockService(TakeoffContentService);

    const stateServiceStub = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      selectedDrawing$: EMPTY,
      contentProviders$: EMPTY,
      favoritesContentProviders$: EMPTY,
      featureDevBreadcrumbs$: of(false),
    });
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: of(<any>{}),
    });

    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateUiModule.forRoot(), TranslocoTestingModule],
      declarations: [
        FavoritesTakeoffComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(TakeoffAddItemComponent),
        MockComponent(TakeoffAssemblyItemSearchComponent),
        MockComponent(ManageExtendedWbsComponent),
        MockComponent(TakeoffAddAssemblyComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffContentService, useFactory: () => takeoffContentServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Favorite search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.favoritesContentProviders$ = of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ]);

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

    it('should configure the search add button text', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('')
        .and.returnValue('')
        .withArgs('takeoff.addTakeoffButton')
        .and.returnValue('translated-takeoff-button');

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'translated-takeoff-button'
      );
    });

    it('should turn off the breadcrumbs in content search', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.breadcrumbsEnabled).toBeFalsy();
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
        'Should return the correct providerKey associated with the source Catalog if the provider key is Favorites and use the sourceId instead of the item id',
        (providerName: string, source: Catalog) => {
          const stateService: StateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>contentProviders);

          const addItemSubject = new Subject();
          const options = new ContentSearchOptions();
          options.api = <any>{
            events: {
              searchItemAdded$: addItemSubject.asObservable(),
            },
          };

          const takeoffContentService = TestBed.inject(TakeoffContentService);
          takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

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

          expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('123456', providerName);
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
          stateService.contentProviders$ = of(<any>contentProviders);

          const takeoffContentService = TestBed.inject(TakeoffContentService);
          takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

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

          addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
          fixture.detectChanges();

          expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('1', 'estimatelineprovider');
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
      stateService.contentProviders$ = of(<any>contentProviders);

      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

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

      addItemSubject.next({
        providerKey: 'favorites',
        data: {
          source: Catalog.TopazNaElectrical,
          sourceId: '123456',
        },
      });
      fixture.detectChanges();
      expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('123456', 'topaz-electrical-ca');
    });

    it('Should return discovery NA content provider for TopazNaElectrical', () => {
      const contentProviders = [
        { providerKey: 'assemblies', name: 'assemblies' },
        { providerKey: 'building-data', name: 'building-data' },
        { providerKey: 'item-library', name: 'item-library' },
        { providerKey: 'luckins-uk', name: 'luckins-uk' },
        { providerKey: 'luckins-igh', name: 'luckins-igh' },
        { providerKey: 'discovery-na-electrical', name: 'discovery-na-electrical' },
      ];

      const stateService: StateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of(<any>contentProviders);

      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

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

      addItemSubject.next({
        providerKey: 'favorites',
        data: {
          source: Catalog.TopazNaElectrical,
          sourceId: '123456',
        },
      });
      fixture.detectChanges();
      expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('123456', 'discovery-na-electrical');
    });
  });

  describe('Add takeoff', () => {
    it('should set the top position of add takeoff item slider panel to adjust for the application top menu', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.panelTopPosition).toEqual('39px');
    });

    it('should open the panel when a search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const stateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of([<any>{}]);

      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();
      fixture.componentInstance.onContentSearchReady(searchOptions);

      // Act
      addItemSubject.next({ data: {} });
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.isOpen).toBeTruthy();
    });

    it('should emit panel open event when a search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const stateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of([<any>{}]);

      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(searchOptions);
      spyOn(component.takeoffPanelOpenChange, 'emit');

      addItemSubject.next({ data: {} });

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should prepare the selected content for takeoff when a search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const stateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of([<any>{}]);

      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();
      fixture.componentInstance.onContentSearchReady(searchOptions);

      // Act
      addItemSubject.next({ data: { id: 'item-id' }, providerKey: 'provider-key' });
      fixture.detectChanges();

      expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('item-id', 'provider-key');
    });

    it('should update the panel open status when the panel closes', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      let isPanelOpen = false;
      fixture.componentInstance.showAddTakeoffPanel$.subscribe((isOpen) => (isPanelOpen = isOpen));

      // Act
      takeoffAddItemComponent.isOpenChange.emit(false);

      expect(isPanelOpen).toEqual(false);
    });

    it('should clear the selected search result after the item has been taken off', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const options = new ContentSearchOptions();
      options.api = <any>{
        clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
      };
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      const component = fixture.componentInstance;
      component.contentSearchOptions = options;
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.isOpenChange.emit(false);

      expect(options.api.clearSelectedResults).toHaveBeenCalled();
    });

    it('should emit an event when the takeoff item component open change', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffPanelOpenChange, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.isOpenChange.emit(true);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the takeoff item component is ready', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffPanelComponentReady, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
          closeTakeoffPanel: () => {},
        },
      };
      takeoffAddItemComponent.componentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the takeoff item measure type is changed', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffMeasureTypeChanged, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      takeoffAddItemComponent.measureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the takeoff item quantity is cleared', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffQuantityCleared, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      takeoffAddItemComponent.quantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the takeoff item is commited', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      let takeoffCommittedEventArgs: TakeoffCommittedEventArgs = {
        shouldSaveAnnotation: false,
      };
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffCommitted, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.takeoffCommitted.emit(takeoffCommittedEventArgs);

      expect(component.takeoffCommitted.emit).toHaveBeenCalledWith(takeoffCommittedEventArgs);
    });

    it('should emit an event when the takeoff item is cancelled', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffCancelled, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.takeoffCancelled.emit();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });
  });

  describe('Add takeoff assembly', () => {
    it('should display takeoff add item component based on line item', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent).toBeDefined();
    });

    it('should not display takeoff add item or takeoff add assembly component when isAssembly is not defined', () => {
      const selectedLineItem: EstimateLineItem = <any>{};
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement.query(By.directive(TakeoffAddItemComponent));

      const takeoffAddAssemblyComponent = fixture.debugElement.query(By.directive(TakeoffAddAssemblyComponent));

      expect(takeoffAddItemComponent).toBeNull();
      expect(takeoffAddAssemblyComponent).toBeNull();
    });

    it('should display takeoff add assembly component when selected line item is assembly', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);

      expect(takeoffAddAssemblyComponent).toBeDefined();
    });

    it('should set the top position of add takeoff assembly slider panel to adjust for the application top menu', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);

      expect(takeoffAddAssemblyComponent.panelTopPosition).toEqual('39px');
    });

    it('should open the panel when an assembly search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const stateService: StateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of([<any>{}]);

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();
      fixture.componentInstance.onContentSearchReady(searchOptions);

      // Act
      addItemSubject.next({ data: {} });
      fixture.detectChanges();

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);

      expect(takeoffAddAssemblyComponent.isOpen).toBeTruthy();
    });

    it('should update the panel open status when the panel closes', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      spyOn(component.takeoffPanelOpenChange, 'emit');

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponent.isOpenChange.emit(false);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should emit an event when the add takeoff assembly item component open change', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);

      fixture.detectChanges();
      spyOn(component.takeoffPanelOpenChange, 'emit');

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponent.isOpenChange.emit(true);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should clear the selected assembly search result after the item has been taken off', () => {
      const options = new ContentSearchOptions();
      options.api = <any>{
        clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
      };
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      const component = fixture.componentInstance;
      component.contentSearchOptions = options;
      fixture.detectChanges();

      const takeoffAddAssemblyComponentComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponentComponent.isOpenChange.emit(false);

      expect(options.api.clearSelectedResults).toHaveBeenCalled();
    });

    it('should emit an event when the assembly item is commited', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffCommitted, 'emit');

      const takeoffAddAssemblyComponentComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponentComponent.takeoffCommitted.emit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the takeoff assembly item is cancelled', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffCancelled, 'emit');

      const takeoffAddAssemblyComponentComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponentComponent.takeoffCancelled.emit();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });

    it('should emit an event when the takeoff measureType changes', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      component.takeoffMeasureTypeChanged.emit = jasmine.createSpy('emit');

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);

      takeoffAddAssemblyComponent.measureTypeChanged.emit();

      expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalled();
    });
  });

  it('should change panelHeight if featureDevBreadcrumbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureDevBreadcrumbs$ = of(true);

    const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.panelHeight).toEqual('calc(100vh - 119px)');
  });
});
