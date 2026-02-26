import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { LibraryTakeoffPanelComponent } from '../../components/library-takeoff-panel/library-takeoff-panel.component';
import { LibraryTakeoffSearchComponent } from './library-takeoff-search.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('LibraryTakeoffSearchComponent', () => {
  let coreTakeoffFacade: CoreTakeoffFacade;
  beforeEach(async () => {
    const stateServiceStub = MockService(HcuiTakeoffLibraryFeatureStateService, {
      searchProviderConfigs$: EMPTY,
    });

    const libraryTakeoffSearchFacade = MockService(LibraryTakeoffSearchFacade);

    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffFinished$: EMPTY,
    });
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        LibraryTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent),
      ],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateServiceStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideProvider(LibraryTakeoffSearchFacade, { useFactory: () => libraryTakeoffSearchFacade });
    TestBed.overrideProvider(CoreTakeoffFacade, { useFactory: () => coreTakeoffFacade });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Takeoff Search', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
      const providerSearchConfigs = [
        { providerKey: 'library1' },
        { providerKey: 'library2' },
      ] as ContentSearchProviderConfig[];
      stateService.searchProviderConfigs$ = of(providerSearchConfigs);

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      expect(takeoffSearchComponent.providerConfigs).toEqual(providerSearchConfigs);
    });

    it('should call the facade with details of the item that was selected for takeoff and put isTakeoffPanelVisible on true', () => {
      const searchFacade = TestBed.inject(LibraryTakeoffSearchFacade);
      jest.spyOn(searchFacade, 'contentSelected');

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      takeoffSearchComponent.takeoffClicked.emit({ providerKey: 'provider', item: { id: 'item-id' } });

      expect(searchFacade.contentSelected).toHaveBeenCalledWith('provider', 'item-id');
      expect(fixture.componentInstance.isTakeoffPanelVisible).toBeTrue();
    });
  });

  describe('Auto Fittings', () => {
    it('should configure the takeoff panel with the automatic fittings enabled state', () => {
       const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.componentInstance.isTakeoffPanelVisible = true;
      
      fixture.detectChanges();

      const panelComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent))
        .injector.get(LibraryTakeoffPanelComponent);

      expect(panelComponent.isAutoFittingsEnabled).toBeTrue();
    });
  });

  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      const component = fixture.componentInstance;

      component.isTakeoffPanelVisible = true;
      fixture.detectChanges();
      
      takeoffFinishedSubject.next();
      expect(component.isTakeoffPanelVisible).toBeFalse();
    });
  });
});
