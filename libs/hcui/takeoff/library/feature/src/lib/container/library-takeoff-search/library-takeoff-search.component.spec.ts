import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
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
      imports: [TranslocoTestingModule],
      declarations: [
        LibraryTakeoffSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent),
      ],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    }).compileComponents();

    TestBed.overrideProvider(LibraryTakeoffSearchFacade, { useFactory: () => libraryTakeoffSearchFacade });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Library search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: HcuiTakeoffLibraryFeatureStateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
      stateService.searchProviderConfigs$ = of(<any>[{ providerKey: 'test' }]);

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[{ providerKey: 'test' }]);
    });

    it('should configure the search add button text for takeoff', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'sharedTakeoffFeatureEn.takeoff.addTakeoffButton'
      );
    });
  });

  describe('onContentSearchReady', () => {
    it('should call takeoffContentSelected when a search item is added', () => {
      const takeoffSearchFacade = TestBed.inject(LibraryTakeoffSearchFacade);
      spyOn(takeoffSearchFacade, 'contentSelected');
      const options = {
        api: {
          events: {
            searchItemsAdded$: of({
              providerKey: Catalog.Topaz,
              data: [
                {
                  id: 'item-id',
                },
              ],
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(LibraryTakeoffSearchComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(takeoffSearchFacade.contentSelected).toHaveBeenCalledWith(Catalog.Topaz, 'item-id');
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
