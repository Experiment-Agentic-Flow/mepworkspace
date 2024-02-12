import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { MockComponent, MockService } from 'ng-mocks';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { By } from '@angular/platform-browser';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;

  beforeEach(waitForAsync(() => {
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
      const applicationSettings = new ApplicationSettings();
      applicationSettings.region = 'NA' as Region;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.categories).toEqual(['Favorites', 'NA']);
    });

    it('should configure the add item options with search configurations for available industries', () => {
      const applicationSettings = new ApplicationSettings();
      applicationSettings.region = 'NA' as Region;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);

      const expectedContentSearchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      spyOn(stateService, 'getSearchConfigs').and.returnValue(of(expectedContentSearchConfigs));

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.addListItemOptions).toEqual({
        searchConfigs: expectedContentSearchConfigs,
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
