import { TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY, of, Subject } from 'rxjs';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { By } from '@angular/platform-browser';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { TakeoffAddItemComponent } from '../takeoff-add-item/takeoff-add-item.component';
import { ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';
import { TakeoffAddAssemblyComponent } from '../takeoff-add-assembly/takeoff-add-assembly.component';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

describe('TakeoffSearchComponent', () => {
  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    selectedLineItem$: of(<any>{}),
  });

  const stateServiceStub = MockService(StateService, {
    selectedEstimateId$: EMPTY,
    selectedDrawing$: EMPTY,
    contentProviders$: EMPTY,
  });

  const takeoffContentServiceStub = MockService(TakeoffContentService);

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiEstimateTakeoffUiModule.forRoot(), TranslocoTestingModule],
        declarations: [
          TakeoffSearchComponent,
          MockComponent(ContentSearchComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(TakeoffAddAssemblyComponent),
        ],
        providers: [
          { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: TakeoffContentService, useFactory: () => takeoffContentServiceStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{});
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set default panel height', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.css('#contentSearchContainer')).nativeElement as HTMLDivElement;
    expect(panel.style.height).toEqual('calc(100vh - 86px)');
  });

  describe('Library search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ]);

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

    it('should filter out the assembly library provider as a content provider', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of(<any>[
        { id: '1', providerKey: 'first', contentSearchConfig: { providerName: 'first' } },
        { id: '2', providerKey: 'second', contentSearchConfig: { providerName: 'second' } },
        { id: '3', providerKey: 'assembly-library', contentSearchConfig: { providerName: 'assembly-library' } },
      ]);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[
        { providerName: 'first' },
        { providerName: 'second' },
      ]);
    });

    it('should configure the search add button text for takeoff', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('')
        .and.returnValue('')
        .withArgs('takeoff.addTakeoffButton')
        .and.returnValue('translated-takeoff-button');

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'translated-takeoff-button'
      );
    });
  });

  describe('Add takeoff', () => {
    it('should set the top position of add takeoff item slider panel to adjust for the application top menu', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const selectedItemSubject = new Subject();
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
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

    it('should show the spinner for takeoff item panel when a search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const selectedItemSubject = new Subject();
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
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

      expect(takeoffAddItemComponent.showBusy$.value).toEqual(true);
    });

    it('should emit panel open event when a search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      const selectedItemSubject = new Subject();
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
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

      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const selectedItemSubject = new Subject();
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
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

    describe('onContentSearchReady', () => {
      it('should call setSelectedLineItem with null when a search result item is not defined and the showAddTakeoffPanel is true', () => {
        const contentProviders: ContentProvider[] = [
          <any>{ providerKey: 'assemblies' },
          <any>{ providerKey: 'building-data' },
          <any>{ providerKey: 'item-library' },
          <any>{ providerKey: 'luckins-uk' },
          <any>{ providerKey: 'luckins-igh' },
          <any>{ providerKey: 'topaz-electrical-us' },
        ];
        const stateService: StateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(contentProviders);
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const fixture = TestBed.createComponent(TakeoffSearchComponent);
        const component = fixture.componentInstance;
        component.showAddTakeoffPanel$.next(true);
        const selectedItemSubject = new Subject();
        const addItemSubject = new Subject();
        const searchOptions = <any>{
          api: {
            events: {
              selectedItem$: selectedItemSubject.asObservable(),
              searchItemAdded$: addItemSubject.asObservable(),
            },
          },
        };
        fixture.detectChanges();

        component.onContentSearchReady(searchOptions);
        selectedItemSubject.next({ data: undefined });
        fixture.detectChanges();

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
      });

      it('should set to true the showBusy subject when a search result item is defined and the showAddTakeoffPanel is true', () => {
        const fixture = TestBed.createComponent(TakeoffSearchComponent);
        const component = fixture.componentInstance;
        component.showAddTakeoffPanel$.next(true);
        const selectedItemSubject = new Subject();
        const addItemSubject = new Subject();
        const searchOptions = <any>{
          api: {
            events: {
              selectedItem$: selectedItemSubject.asObservable(),
              searchItemAdded$: addItemSubject.asObservable(),
            },
          },
        };
        fixture.detectChanges();

        component.onContentSearchReady(searchOptions);
        selectedItemSubject.next({ data: <any>{ id: '1' } });
        fixture.detectChanges();

        const showMepBusyForSelectionEmits = [];
        component.showBusy$.subscribe((result) => showMepBusyForSelectionEmits.push(result));

        expect(showMepBusyForSelectionEmits[0]).toEqual(true);
      });

      it('should call prepareContentForTakeoff with the selected item id and provider key when a search result item is defined and the showAddTakeoffPanel is true', () => {
        const contentProviders: ContentProvider[] = [
          <any>{ providerKey: 'assemblies' },
          <any>{ providerKey: 'building-data' },
          <any>{ providerKey: 'item-library' },
          <any>{ providerKey: 'luckins-uk' },
          <any>{ providerKey: 'luckins-igh' },
          <any>{ providerKey: 'topaz-electrical-us' },
        ];
        const stateService: StateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(contentProviders);
        const contentService: TakeoffContentService = TestBed.inject(TakeoffContentService);
        contentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

        const fixture = TestBed.createComponent(TakeoffSearchComponent);
        const component = fixture.componentInstance;
        component.showAddTakeoffPanel$.next(true);
        const selectedItemSubject = new Subject();
        const addItemSubject = new Subject();
        const searchOptions = <any>{
          api: {
            events: {
              selectedItem$: selectedItemSubject.asObservable(),
              searchItemAdded$: addItemSubject.asObservable(),
            },
          },
        };
        fixture.detectChanges();

        component.onContentSearchReady(searchOptions);
        const id = '1';
        const providerKey = 'building-data';

        selectedItemSubject.next({ data: <any>{ id: id }, providerKey: providerKey });
        fixture.detectChanges();

        expect(contentService.prepareContentForTakeoff).toHaveBeenCalledWith(id, providerKey);
      });

      it('should NOT call prepareContentForTakeoff when showAddTakeoffPanel is false', () => {
        const contentService: TakeoffContentService = TestBed.inject(TakeoffContentService);
        contentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');

        const fixture = TestBed.createComponent(TakeoffSearchComponent);
        const component = fixture.componentInstance;
        component.showAddTakeoffPanel$.next(false);
        const selectedItemSubject = new Subject();
        const addItemSubject = new Subject();
        const searchOptions = <any>{
          api: {
            events: {
              selectedItem$: selectedItemSubject.asObservable(),
              searchItemAdded$: addItemSubject.asObservable(),
            },
          },
        };
        fixture.detectChanges();

        component.onContentSearchReady(searchOptions);
        const id = '1';
        const providerKey = 'building-data';

        selectedItemSubject.next({ data: <any>{ id: id }, providerKey: providerKey });
        fixture.detectChanges();

        expect(contentService.prepareContentForTakeoff).not.toHaveBeenCalled();
      });
    });

    it('should update the panel open status when the panel closes', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
        },
      };
      takeoffAddItemComponent.componentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the takeoff item measure type is changed', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: false };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
        shouldSaveAnnotation: false
      };
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
    it('should emit an event when the takeoff assembly quantities are cleared', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffQuantityCleared, 'emit');

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      takeoffAddAssemblyComponent.takeoffQuantitiesCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should set the top position of add takeoff assembly slider panel to adjust for the application top menu', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);

      expect(takeoffAddAssemblyComponent.panelTopPosition).toEqual('39px');
    });

    it('should open the panel when an assembly search result is selected', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const selectedItemSubject = new Subject();
      const addItemSubject = new Subject();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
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

    it('should emit an event when the takeoff assembly is commited', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffCommitted, 'emit');

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponent.takeoffCommitted.emit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
    });

    it('should update the panel open status when the panel closes', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddAssemblyComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);

      let isPanelOpen = false;
      fixture.componentInstance.showAddTakeoffPanel$.subscribe((isOpen) => (isPanelOpen = isOpen));

      // Act
      takeoffAddAssemblyComponent.isOpenChange.emit(false);

      expect(isPanelOpen).toEqual(false);
    });

    it('should clear the selected assembly search result after the item has been taken off', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const options = new ContentSearchOptions();
      options.api = <any>{
        clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
      };
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

    it('should emit an event when the assembly item component open change', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const component = fixture.componentInstance;
      component.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();
      spyOn(component.takeoffPanelOpenChange, 'emit');

      const takeoffAddAssemblyComponentComponent = fixture.debugElement
        .query(By.directive(TakeoffAddAssemblyComponent))
        .injector.get(TakeoffAddAssemblyComponent);
      takeoffAddAssemblyComponentComponent.isOpenChange.emit(true);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the assembly item is cancelled', () => {
      const selectedLineItem: EstimateLineItem = <any>{ isAssembly: true };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
});
