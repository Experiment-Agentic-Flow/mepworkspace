import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import {
  ContentSearchProviderConfig
} from '@hcworkspace/shared/content/unified-search/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AssemblyTakeoffPanelComponent } from 'libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { LibraryTakeoffPanelComponent } from 'libs/hcui/takeoff/library/feature/src/lib/components/library-takeoff-panel/library-takeoff-panel.component';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
import { FavoriteTakeoffSearchComponent } from './favorite-takeoff-search.component';

describe('FavoriteTakeoffSearchComponent', () => {
  beforeEach(async() => {
    const stateServiceStub = MockService(TakeoffFavoritesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
      isFavoritesNewUXEnabled$: of(false),
    });

    const libraryTakeoffFacade = MockService(LibraryTakeoffFacade);
    const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade);
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffFinished$: EMPTY
    });

    await TestBed.configureTestingModule({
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
        FavoriteTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
        { provide: TakeoffFavoritesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Takeoff Search', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService = TestBed.inject(TakeoffFavoritesFeatureStateServiceInterface);
      const providerSearchConfigs = [
        { providerKey: 'library1' },
        { providerKey: 'library2' },
      ] as ContentSearchProviderConfig[];
      stateService.searchProviderConfigs$ = of(providerSearchConfigs);

      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      expect(takeoffSearchComponent.providerConfigs).toEqual(providerSearchConfigs);
    });

    describe('Library Favorite Item', () => {
      it('should call takeoffLibraryContent when the item selected originates from item library', () => {
        const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
        spyOn(libraryTakeoffFacade, 'takeoffLibraryContent');
        const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

        // Act
        fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Topaz, sourceId: 'item-id' } });

        // Assert
        expect(libraryTakeoffFacade.takeoffLibraryContent).toHaveBeenCalledWith(Catalog.Topaz, 'item-id');
      });

      it('should call takeoffLibraryContent when the item selected originates from item library and new UX favorites are enabled', () => {
        const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
        spyOn(libraryTakeoffFacade, 'takeoffLibraryContent');
        const stateService = TestBed.inject(TakeoffFavoritesFeatureStateServiceInterface);
        stateService.isFavoritesNewUXEnabled$ = of(true);
        const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
        fixture.detectChanges();

        // Act
        fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Topaz, sourceIdentifier: 'item-id' } });

        // Assert
        expect(libraryTakeoffFacade.takeoffLibraryContent).toHaveBeenCalledWith(Catalog.Topaz, 'item-id');
      });

      it('should NOT call takeoffLibraryContent when the item selected does not originate from item library', () => {
        const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
        spyOn(libraryTakeoffFacade, 'takeoffLibraryContent');
        const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

        // Act
        fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Assemblies } });

        // Assert
        expect(libraryTakeoffFacade.takeoffLibraryContent).not.toHaveBeenCalled();
      });

      it('should hide the library takeoff panel when the item selected does not originate from item library', () => {
        const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

        // Act
        fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Assemblies } });
        fixture.detectChanges();

        // Assert
        const libraryTakeoffPanel = fixture.debugElement.query(By.directive(LibraryTakeoffPanelComponent));

        expect(libraryTakeoffPanel).toBeNull();
      });

      it('should show the library takeoff panel when the item selected originates from item library', () => {
        const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

        // Act
        fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Topaz } });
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
        fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Luckins } });

        // Assert
        expect(toastService.error).toHaveBeenCalledWith('en.favoriteTakeoffFeature.addItem.luckinsError');
      });

      it('should hide the takeoff panel after takeoff is finished', () => {
        const takeoffFinishedSubject = new Subject<void>();
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();
        const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
        fixture.componentInstance.showLibraryItemPanel = true;
        fixture.detectChanges();

        // Act
        takeoffFinishedSubject.next();
        fixture.detectChanges();

        // Assert
        const libraryTakeoffPanel = fixture.debugElement.query(By.directive(AssemblyTakeoffPanelComponent));
        expect(libraryTakeoffPanel).toBeNull();
      });
    });

    describe('Assemblies Favorite', () => {
      const testCases = [Catalog.Assemblies, Catalog.AssemblyLibrary];
      testCases.forEach((assemblyCatalog) => {
        it(`should call takeoffAssembly when the item selected originates from ${assemblyCatalog}`, () => {
          const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
          spyOn(assemblyTakeoffFacade, 'takeoffAssembly');
          const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

          // Act
          fixture.componentInstance.onTakeoffClicked({ item: { source: assemblyCatalog, sourceId: 'item-id' } });

          // Assert
          expect(assemblyTakeoffFacade.takeoffAssembly).toHaveBeenCalledWith(assemblyCatalog, 'item-id');
        });

        it(`should NOT call takeoffAssembly when the item selected does not originate from ${assemblyCatalog}`, () => {
          const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
          spyOn(assemblyTakeoffFacade, 'takeoffAssembly');
          const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

          // Act
          fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Topaz, sourceId: 'item-id' } });

          // Assert
          expect(assemblyTakeoffFacade.takeoffAssembly).not.toHaveBeenCalled();
        });

        it(`should hide the assembly takeoff panel when the item selected does not originate from ${assemblyCatalog}`, () => {
          const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

          // Act
          fixture.componentInstance.onTakeoffClicked({ item: { source: Catalog.Topaz }});
          fixture.detectChanges();

          // Assert
          const assemblyTakeoffPanel = fixture.debugElement.query(By.directive(AssemblyTakeoffPanelComponent));

          expect(assemblyTakeoffPanel).toBeNull();
        });

        it(`should show the assembly takeoff panel when the item selected originates from ${assemblyCatalog}`, () => {
          const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);

          // Act
          fixture.componentInstance.onTakeoffClicked({ item: { source: assemblyCatalog } });
          fixture.detectChanges();

          // Assert
          const assemblyTakeoffPanel = fixture.debugElement.query(By.directive(AssemblyTakeoffPanelComponent));

          expect(assemblyTakeoffPanel).not.toBeNull();
        });

        it('should hide the assembly takeoff panel after takeoff has finished', () => {
          const takeoffFinishedSubject = new Subject<void>();
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();
          const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
          fixture.componentInstance.showAssemblyPanel = true;
          fixture.detectChanges();

          // Act
          takeoffFinishedSubject.next();
          fixture.detectChanges();

          // Assert
          const assemblyTakeoffPanel = fixture.debugElement.query(By.directive(AssemblyTakeoffPanelComponent));
          expect(assemblyTakeoffPanel).toBeNull();
        });
      });
    });
  });

  describe('Auto Fittings', () => {
    it('should configure the takeoff panel with the automatic fittings enabled state', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffSearchComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.componentInstance.showLibraryItemPanel = true;
      fixture.detectChanges();

      const panelComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffPanelComponent))
        .injector.get(LibraryTakeoffPanelComponent);

      expect(panelComponent.isAutoFittingsEnabled).toBeTrue();
    });
  });
});
