import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    const stateService = MockService(StateService, {
      componentProviders$: of([]),
      applicationSettings$: of({} as any),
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
      imports: [MockComponent(ContentListContainerComponent)],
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
        {
          provide: FeatureFlagsApi,
          useValue: featureFlagsApi,
        },
        {
          provide: AuthenticateApi,
          useValue: authenticateApi,
        },
        provideZoneChangeDetection(),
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
    const contentListContainerQuery = () => {
      return fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);
    };

    it('should set the list categories based on the feature scope identifier and current region', () => {
      const applicationSettings = new ApplicationSettings();
      applicationSettings.region = 'NA' as Region;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);

      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.categories).toEqual(['Estimating:Favorites', 'NA']);
    });

    it('should enable the add item option with search configuration', () => {
      const expectedContentSearchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      const stateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'getSearchConfigs').mockReturnValue(of(expectedContentSearchConfigs));

      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.isAddItemEnabled()).toBeTrue();
      expect(contentListContainer.options.listItemOptions.searchConfigs).toEqual(expectedContentSearchConfigs);
    });

    it('should disable the create item option', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.isCreateItemEnabled()).toBeFalse();
    });

    it('should provide column options with the columns from the grid column definition', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.columnOptions).toEqual([
        { caption: 'caption', dataField: 'dataField' },
      ]);
    });

    it('should provide a storage key for the grid state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.storageKey).toBe(
        'favorite-lists-content-search-grid-user-state-user_123'
      );
    });
  });
});
