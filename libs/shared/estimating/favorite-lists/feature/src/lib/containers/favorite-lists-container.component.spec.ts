import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { Observable, Subject, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { MockComponent, MockService } from 'ng-mocks';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { IndustryToolbarComponent } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { By } from '@angular/platform-browser';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;

  beforeEach(waitForAsync(() => {
    const stateService = MockService(StateService, {
      componentProviders$: of([]),
      applicationSettings$: of({} as any),
      hvacFeatureEnabled$: of(false),
      getSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
        return of([]);
      },
    });

    const favoriteListsFacade = MockService(FavoriteListsFacade);
    spyOnAllFunctions(favoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = new Subject<string>();

    const favoriteItemsGridColumnDefinition = MockService(FavoriteItemsGridColumnDefinition, {
      getColumns(): any {
        return [{ caption: 'caption', dataField: 'dataField' }];
      },
    });

    TestBed.configureTestingModule({
      imports: [MockComponent(ContentListContainerComponent), MockComponent(IndustryToolbarComponent)],
      declarations: [FavoriteListsContainerComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        {
          provide: FavoriteListsFacade,
          useValue: favoriteListsFacade,
        },
        {
          provide: FavoriteItemsGridColumnDefinition,
          useValue: favoriteItemsGridColumnDefinition,
        },
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(FavoriteListsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  [
    {
      hvacFeatureEnabled: true,
      expectedIndustries: [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ],
    },
    {
      hvacFeatureEnabled: false,
      expectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
    },
  ].forEach(({ hvacFeatureEnabled, expectedIndustries }) => {
    it('should set the available industries for the toolbar', () => {
      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ] as DiscriminatorIndustry[];
      const applicationSettings = new ApplicationSettings();
      applicationSettings.selectedIndustries = availableIndustries;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);
      stateService.hvacFeatureEnabled$ = of(hvacFeatureEnabled);

      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);
      initComponent();

      const toolbar = fixture.debugElement
        .query(By.directive(IndustryToolbarComponent))
        .injector.get(IndustryToolbarComponent);

      expect(toolbar.industries).toEqual(expectedIndustries);
    });
  });

  it('should set the selected industry to the first available industry', () => {
    const availableIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
      DiscriminatorIndustry.HVAC,
    ] as DiscriminatorIndustry[];
    const applicationSettings = new ApplicationSettings();
    applicationSettings.selectedIndustries = availableIndustries;
    const stateService = TestBed.inject(StateService);
    stateService.applicationSettings$ = of(applicationSettings);
    stateService.hvacFeatureEnabled$ = of(true);

    const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);
    initComponent();

    expect(component.selectedIndustry).toEqual(availableIndustries[0]);
  });

  describe('Content list configuration', () => {
    it('should configure the list categories based on the currently active industry, region and the default category', () => {
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);

      const applicationSettings = new ApplicationSettings();
      applicationSettings.region = 'NA' as Region;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.categories).toEqual(['Favorites', 'Electrical', 'NA']);
    });

    it('should configure the add item options with search configurations for the active industry', () => {
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);

      const stateService = TestBed.inject(StateService);
      const expectedContentSearchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      spyOn(stateService, 'getSearchConfigs').withArgs('Electrical').and.returnValue(of(expectedContentSearchConfigs));

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.addListItemOptions).toEqual({
        searchConfigs: expectedContentSearchConfigs,
      });
    });

    it('should configure the column options with the columns from the grid column definition', () => {
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.columnOptions).toEqual([{ caption: 'caption', dataField: 'dataField' }]);
    });
  });

  it('should update the activeIndustry with the selected industry', () => {
    const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
    initComponent();

    component.onIndustryTabChanged(DiscriminatorIndustry.Electrical);

    expect(favoriteListsFacade.industrySelected).toHaveBeenCalledWith('Electrical');
  });
});
