import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsApi } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/api';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;
  let favoriteListsApi: FavoriteListsApi;
  let applicationSettingsApi: ApplicationSettingsApi;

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

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal(null),
    });

    favoriteListsApi = MockService(FavoriteListsApi, {
      getSearchConfig: () => of({} as ContentSearchProviderConfig),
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
          provide: ApplicationSettingsApi,
          useValue: applicationSettingsApi,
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
        {
          provide: FavoriteListsApi,
          useValue: favoriteListsApi,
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
      const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi) as any;
      applicationSettingsApi.region.set('NA' as Region);
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.categories).toEqual(['Estimating:Favorites', 'NA']);
    });

    it('should enable the add item option with search configuration', () => {
      const expectedContentSearchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      const favoriteListsApi = TestBed.inject(FavoriteListsApi);
      jest.spyOn(favoriteListsApi, 'getSearchConfig').mockReturnValue(of(expectedContentSearchConfigs[0]));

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
