import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
import { FavoriteTakeoffSearchComponent } from './favorite-takeoff-search.component';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffPanelComponent } from 'libs/hcui/takeoff/library/feature/src/lib/components/library-takeoff-panel/library-takeoff-panel.component';

describe('FavoriteTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(TakeoffFavoritesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
    });

    const libraryTakeoffFacade = MockService(LibraryTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        FavoriteTakeoffSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent)
      ],
      providers: [
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        { provide: TakeoffFavoritesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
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
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Search configuration', () => {
    it('should add the provider configuration', () => {
      const stateService = TestBed.inject(TakeoffFavoritesFeatureStateServiceInterface);
      stateService.searchProviderConfigs$ = of(<any>[{ providerKey: 'favorites' }]);

      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[{ providerKey: 'favorites' }]);
    });

    it('should configure the add button text', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'sharedTakeoffFeatureEn.takeoff.addTakeoffButton'
      );
    });
  });

  describe('Library Favorite Item', () => {
    const configureSearchOptions = (catalog: string, id: string) => {
      return {
        api: {
          events: {
            searchItemsAdded$: of({
              providerKey: 'Favorites',
              data: [
                {
                  source: catalog,
                  sourceId: id,
                },
              ],
            }),
          },
        },
      };
    }

    it('should call libraryContentSelected when a favorite library item is selected for takeoff', () => {
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      spyOn(libraryTakeoffFacade, 'libraryContentSelected');
      const options = configureSearchOptions(Catalog.Topaz, 'item-id');

      // Act
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(libraryTakeoffFacade.libraryContentSelected).toHaveBeenCalledWith(Catalog.Topaz, 'item-id');
    });

    it('should NOT call libraryContentSelected when a favorite assembly item is selected for takeoff', () => {
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      spyOn(libraryTakeoffFacade, 'libraryContentSelected');
      const options = configureSearchOptions(Catalog.Assemblies, 'item-id');

      // Act
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(libraryTakeoffFacade.libraryContentSelected).not.toHaveBeenCalled();
    });

    it('should hide the library takeoff panel when favorite assembly item is selected for takeoff', () => {
      const options = configureSearchOptions(Catalog.Assemblies, 'item-id');

      // Act
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);
      fixture.detectChanges();

      // Assert
      const libraryTakeoffPanel = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent));

      expect(libraryTakeoffPanel).toBeNull();
    });

    it('should show the library takeoff panel when favorite library item is selected for takeoff', () => {
      const options = configureSearchOptions(Catalog.Topaz, 'item-id');

      // Act
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);
      fixture.detectChanges();

      // Assert
      const libraryTakeoffPanel = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent));

      expect(libraryTakeoffPanel).not.toBeNull();
    });
  });

  describe('Auto Fittings', () => {
    it('should configure the takeoff panel with the automatic fittings enabled state', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.componentInstance.isLibraryItem = true;
      fixture.detectChanges();

      const panelComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent))
        .injector.get(LibraryTakeoffPanelComponent);

      expect(panelComponent.isAutoFittingsEnabled).toBeTrue();
    });
  });
});
