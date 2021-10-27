import { TestBed, waitForAsync } from '@angular/core/testing';
import { FavoritesTakeoffComponent } from './favorites-takeoff.component';
import { EMPTY, of, Subject } from 'rxjs';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockProvider, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffAddItemComponent } from '../takeoff-add-item/takeoff-add-item.component';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { By } from '@angular/platform-browser';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { using } from 'jasmine-test-cases';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { ManageExtendedWbsComponent, ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { StateService } from '../../application-services/state.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';

describe('FavoritesTakeoffComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const takeoffContentServiceStub = MockProvider(TakeoffContentService, {
        prepareContentForTakeoff() {},
      });
      const stateServiceStub = MockService(StateService, {
        selectedEstimateId$: EMPTY,
        selectedDrawing$: EMPTY,
        featureNewApplicationNavigation$: EMPTY,
        contentProviders$: EMPTY,
        favoritesContentProviders$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [HcuiEstimateTakeoffUiModule.forRoot(), TranslocoTestingModule],
        declarations: [
          FavoritesTakeoffComponent,
          MockComponent(ContentSearchComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(TakeoffAssemblyItemSearchComponent),
          MockComponent(ManageWorkBreakdownsComponent),
          MockComponent(ManageExtendedWbsComponent),
        ],
        providers: [
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: TakeoffContentService, useFactory: () => takeoffContentServiceStub },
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

    it('Should return discovery assemblies provider for Assemblies catalog', () => {
      const contentProviders = [
        { providerKey: 'discovery-assemblies', name: 'discovery-assemblies' },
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
          source: Catalog.Assemblies,
          sourceId: '123456',
        },
      });
      fixture.detectChanges();
      expect(takeoffContentService.prepareContentForTakeoff).toHaveBeenCalledWith('123456', 'discovery-assemblies');
    });
  });

  describe('Add takeoff', () => {
    it('should set the top position of add takeoff item slider panel to adjust for the application top menu', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(false);

      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.panelTopPosition).toEqual('39px');
    });

    it('should open the panel when a search result is selected', () => {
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
      spyOn(component.takeoffItemOpenChange, 'emit');

      addItemSubject.next({ data: {} });

      expect(component.takeoffItemOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should prepare the selected content for takeoff when a search result is selected', () => {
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
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(true);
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
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffItemOpenChange, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.isOpenChange.emit(true);

      expect(component.takeoffItemOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the takeoff item component is ready', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffItemComponentReady, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
        },
      };
      takeoffAddItemComponent.componentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffItemComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the takeoff item measure type is changed', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffItemMeasureTypeChanged, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      takeoffAddItemComponent.measureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffItemMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the takeoff item quantity is cleared', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffItemQuantityCleared, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      takeoffAddItemComponent.quantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffItemQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the takeoff item is commited', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffItemCommitted, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.takeoffCommitted.emit();

      expect(component.takeoffItemCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the takeoff item is cancelled', () => {
      const fixture = TestBed.createComponent(FavoritesTakeoffComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffItemCancelled, 'emit');

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItemComponent.takeoffCancelled.emit();

      expect(component.takeoffItemCancelled.emit).toHaveBeenCalled();
    });
  });
});
