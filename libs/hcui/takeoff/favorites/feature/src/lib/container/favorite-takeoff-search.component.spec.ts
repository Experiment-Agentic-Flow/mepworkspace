import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
import { FavoriteTakeoffSearchComponent } from './favorite-takeoff-search.component';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffPanelComponent } from 'libs/hcui/takeoff/library/feature/src/lib/components/library-takeoff-panel/library-takeoff-panel.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyTakeoffPanelComponent } from 'libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';

describe('FavoriteTakeoffComponent', () => {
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
  };

  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(TakeoffFavoritesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
    });

    const libraryTakeoffFacade = MockService(LibraryTakeoffFacade);
    const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        FavoriteTakeoffSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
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
    it('should call takeoffLibraryContent when the item selected originates from item library', () => {
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      spyOn(libraryTakeoffFacade, 'takeoffLibraryContent');
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.Topaz, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(libraryTakeoffFacade.takeoffLibraryContent).toHaveBeenCalledWith(Catalog.Topaz, 'item-id');
    });

    it('should NOT call takeoffLibraryContent when the item selected does not originate from item library', () => {
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      spyOn(libraryTakeoffFacade, 'takeoffLibraryContent');
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.Assemblies, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(libraryTakeoffFacade.takeoffLibraryContent).not.toHaveBeenCalled();
    });

    it('should hide the library takeoff panel when the item selected does not originate from item library', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.Assemblies, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);
      fixture.detectChanges();

      // Assert
      const libraryTakeoffPanel = fixture.debugElement.query(By.directive(LibraryTakeoffPanelComponent));

      expect(libraryTakeoffPanel).toBeNull();
    });

    it('should show the library takeoff panel when the item selected originates from item library', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.Topaz, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);
      fixture.detectChanges();

      // Assert
      const libraryTakeoffPanel = fixture.debugElement.query(By.directive(LibraryTakeoffPanelComponent));

      expect(libraryTakeoffPanel).not.toBeNull();
    });

    it('should display a toast error message to notify the user that historical Luckins Favorite items cannot be taken off', () => {
      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.detectChanges();

      // Act
      const options = configureSearchOptions(Catalog.Luckins, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(toastService.error).toHaveBeenCalledWith('en.favoriteTakeoffFeature.addItem.luckinsError');
    });
  });

  describe('Auto Fittings', () => {
    it('should configure the takeoff panel with the automatic fittings enabled state', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.componentInstance.isLibraryItemSelected = true;
      fixture.detectChanges();

      const panelComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent))
        .injector.get(LibraryTakeoffPanelComponent);

      expect(panelComponent.isAutoFittingsEnabled).toBeTrue();
    });
  });

  describe('Assemblies Favorite', () => {
    it('should call takeoffAssemblyContent when the item selected originates from assembly library', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'takeoffAssemblyContent');
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.AssemblyLibrary, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(assemblyTakeoffFacade.takeoffAssemblyContent).toHaveBeenCalledWith(Catalog.AssemblyLibrary, 'item-id');
    });

    it('should NOT call takeoffAssemblyContent when the item selected does not originate from assembly library', () => {
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      spyOn(assemblyTakeoffFacade, 'takeoffAssemblyContent');
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.Topaz, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);

      // Assert
      expect(assemblyTakeoffFacade.takeoffAssemblyContent).not.toHaveBeenCalled();
    });

    it('should hide the assembly takeoff panel when the item selected does not originate from assembly library', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.Topaz, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);
      fixture.detectChanges();

      // Assert
      const assemblyTakeoffPanel = fixture.debugElement.query(By.directive(AssemblyTakeoffPanelComponent));

      expect(assemblyTakeoffPanel).toBeNull();
    });

    it('should show the assembly takeoff panel when the item selected originates from assembly library', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

      // Act
      const options = configureSearchOptions(Catalog.AssemblyLibrary, 'item-id');
      fixture.componentInstance.onContentSearchReady(<any>options);
      fixture.detectChanges();

      // Assert
      const assemblyTakeoffPanel = fixture.debugElement.query(By.directive(AssemblyTakeoffPanelComponent));

      expect(assemblyTakeoffPanel).not.toBeNull();
    });
  });
});
