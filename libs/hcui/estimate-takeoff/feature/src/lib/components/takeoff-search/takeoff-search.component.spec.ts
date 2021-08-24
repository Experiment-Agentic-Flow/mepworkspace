import { TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY, of, Subject } from 'rxjs';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { By } from '@angular/platform-browser';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { TakeoffAddItemComponent } from '../takeoff-add-item/takeoff-add-item.component';

describe('TakeoffSearchComponent', () => {
  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

  const stateServiceStub = MockService(StateService, {
    selectedEstimateId$: EMPTY,
    selectedDrawing$: EMPTY,
    featureNewApplicationNavigation$: EMPTY,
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
          MockComponent(TakeoffAssemblyItemSearchComponent),
          MockComponent(ManageWorkBreakdownsComponent),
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

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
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
    it('should set the top position and height of add takeoff item slider panel when the new application navigation is not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(false);

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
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
      fixture.componentInstance.showAddTakeoffPanel$.next(true);
      fixture.detectChanges();

      const takeoffAddItemComponent = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);

      expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 133px)');
      expect(takeoffAddItemComponent.panelTopPosition).toEqual('85px');
    });

    it('should open the panel when a search result is selected', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureNewApplicationNavigation$ = of(false);
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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

    it('should prepare the selected content for takeoff when a search result is selected', () => {
      const takeoffContentService = TestBed.inject(TakeoffContentService);
      takeoffContentService.prepareContentForTakeoff = jasmine.createSpy('prepareContentForTakeoff');
      
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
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
  });
});
