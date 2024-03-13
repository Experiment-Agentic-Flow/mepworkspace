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
      spyOn(stateService, 'getSearchConfigs').and.returnValue(of(expectedContentSearchConfigs));

      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions).toEqual(
        jasmine.objectContaining({
          isAddItemToListEnabled: true,
          searchConfigs: expectedContentSearchConfigs,
        })
      );
    });

    it('should disable the create item option', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions).toEqual(
        jasmine.objectContaining({
          isCreateItemEnabled: false,
        })
      );
    });

    it('should provide column options with the columns from the grid column definition', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery()

      expect(contentListContainer.options.listItemOptions.columnOptions).toEqual([
        { caption: 'caption', dataField: 'dataField' },
      ]);
    });
  });
});
