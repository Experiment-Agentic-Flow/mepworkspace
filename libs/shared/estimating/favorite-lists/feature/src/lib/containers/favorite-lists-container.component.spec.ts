import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { MockComponent, MockService } from 'ng-mocks';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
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

  describe('Content list configuration', () => {
    it('should configure the list categories based on the region', () => {
      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ] as DiscriminatorIndustry[];
      const applicationSettings = new ApplicationSettings();
      applicationSettings.selectedIndustries = availableIndustries;
      applicationSettings.region = 'NA' as Region;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.categories).toEqual(['Favorites', 'NA']);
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
      it('should configure the add item options with search configurations for available industries', () => {
        const applicationSettings = new ApplicationSettings();
        applicationSettings.selectedIndustries = expectedIndustries;
        applicationSettings.region = 'NA' as Region;
        const stateService = TestBed.inject(StateService);
        stateService.applicationSettings$ = of(applicationSettings);
        stateService.hvacFeatureEnabled$ = of(hvacFeatureEnabled);

        const expectedContentSearchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
        spyOn(stateService, 'getSearchConfigs')
          .withArgs(expectedIndustries)
          .and.returnValue(of(expectedContentSearchConfigs));

        initComponent();

        const contentListContainer = fixture.debugElement
          .query(By.directive(ContentListContainerComponent))
          .injector.get(ContentListContainerComponent);

        expect(contentListContainer.options.addListItemOptions).toEqual({
          searchConfigs: expectedContentSearchConfigs,
        });
      });
    });

    it('should configure the column options with the columns from the grid column definition', () => {
      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.columnOptions).toEqual([{ caption: 'caption', dataField: 'dataField' }]);
    });
  });
});
