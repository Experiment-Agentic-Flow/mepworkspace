import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { LibraryTakeoffPanelComponent } from '../../components/library-takeoff-panel/library-takeoff-panel.component';
import { LibraryTakeoffSearchComponent } from './library-takeoff-search.component';

describe('LibraryTakeoffSearchComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(HcuiTakeoffLibraryFeatureStateService, {
      searchProviderConfigs$: EMPTY,
    });

    const libraryTakeoffSearchFacade = MockService(LibraryTakeoffSearchFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        LibraryTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent),
      ],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    }).compileComponents();

    TestBed.overrideProvider(LibraryTakeoffSearchFacade, { useFactory: () => libraryTakeoffSearchFacade });
  }));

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

    it('should call the facade with details of the item that was selected for takeoff', () => {
      const searchFacade = TestBed.inject(LibraryTakeoffSearchFacade);
      spyOn(searchFacade, 'contentSelected');

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);
      
      takeoffSearchComponent.takeoffClicked.emit({ providerKey: 'provider', item: { id: 'item-id'}});

      expect(searchFacade.contentSelected).toHaveBeenCalledWith('provider', 'item-id');
    });
  });

  describe('Auto Fittings', () => {
    it('should configure the takeoff panel with the automatic fittings enabled state', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const panelComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent))
        .injector.get(LibraryTakeoffPanelComponent);

      expect(panelComponent.isAutoFittingsEnabled).toBeTrue();
    });
  });
});
