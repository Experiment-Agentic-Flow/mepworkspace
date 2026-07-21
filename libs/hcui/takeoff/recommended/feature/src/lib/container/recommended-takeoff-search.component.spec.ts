import { AssemblyTakeoffPanelComponent } from './../../../../../assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { provideZoneChangeDetection } from '@angular/core';
import { CustomItemsTakeoffPanelComponent } from './../../../../../custom-items/feature/src/lib/components/custom-items-takeoff-panel/custom-items-takeoff-panel.component';
import { LibraryTakeoffPanelComponent } from './../../../../../library/feature/src/lib/components/library-takeoff-panel/library-takeoff-panel.component';
import { TakeoffSearchComponent } from './../../../../../core/feature/src/lib/components/takeoff-search/takeoff-search.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecommendedTakeoffSearchComponent } from './recommended-takeoff-search.component';
import { TakeoffRecommendedFeatureStateServiceInterface } from '../application-services/state.service';
import { MockComponent, MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, Subject, of } from 'rxjs';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { EstimateAssembliesTakeoffFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('RecommendedTakeoffSearchComponent', () => {
  let component: RecommendedTakeoffSearchComponent;
  let fixture: ComponentFixture<RecommendedTakeoffSearchComponent>;

  const stateService = MockService(TakeoffRecommendedFeatureStateServiceInterface, {
    searchProviderConfigs$: EMPTY,
    annotationGroups$: EMPTY,
    setCurrentAnnotationGroup: jest.fn(),
  });

  const coreTakeoffApi = MockService(CoreTakeoffApi, { takeoffFinished$: EMPTY });
  const libraryTakeoffFacade = MockService(LibraryTakeoffFacade);
  const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade);
  const estimateAssembliesTakeoffFacade = MockService(EstimateAssembliesTakeoffFacade);
  const customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        RecommendedTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(LibraryTakeoffPanelComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
        MockComponent(CustomItemsTakeoffPanelComponent),
      ],
      providers: [
        provideMockStore({}),
        { provide: TakeoffRecommendedFeatureStateServiceInterface, useFactory: () => stateService },
        { provide: CoreTakeoffApi, useFactory: () => coreTakeoffApi },
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
        { provide: EstimateAssembliesTakeoffFacade, useFactory: () => estimateAssembliesTakeoffFacade },
        { provide: CustomItemsTakeoffFacade, useFactory: () => customItemsTakeoffFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the providerConfigs$', () => {
      const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
      const mockProviderConfigs = [<any>{ providerName: 'test' }];
      mockStateService.searchProviderConfigs$ = of(mockProviderConfigs);

      fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.providerConfigs$.subscribe((result) => {
        expect(result).toEqual(mockProviderConfigs);
      });
    });

    it('should close all the panels if the takeoff has finished', () => {
      const coreTakeoffApi = TestBed.inject(CoreTakeoffApi);
      const takeOffFinishedSubject = new Subject<void>();
      coreTakeoffApi.takeoffFinished$ = takeOffFinishedSubject.asObservable();

      fixture = TestBed.createComponent(RecommendedTakeoffSearchComponent);
      component = fixture.componentInstance;
      component.showLibraryTakeoffPanel = true;
      component.showAssemblyTakeoffPanel = true;
      component.showCustomTakeoffPanel = true;
      fixture.detectChanges();
      takeOffFinishedSubject.next();

      expect(component.showLibraryTakeoffPanel).toEqual(false);
      expect(component.showAssemblyTakeoffPanel).toEqual(false);
      expect(component.showCustomTakeoffPanel).toEqual(false);
    });
  });

  describe('onTakeoffClicked', () => {
    it(`should show the library takeoff panel, close any other open panels, set the current annotation group
      and emit the takeoffRecommendedLibraryContent action when the item selected is an item library item`, () => {
      const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      jest.spyOn(libraryTakeoffFacade, 'takeoffRecommendedLibraryContent');
      const mockAnnotationGroups = [{ id: 'AN_123' }];

      mockStateService.annotationGroups$ = of(<any>mockAnnotationGroups);
      jest.spyOn(mockStateService, 'setCurrentAnnotationGroup');
      component.showLibraryTakeoffPanel = false;
      component.showAssemblyTakeoffPanel = true;
      component.showCustomTakeoffPanel = false;

      component.onTakeoffClicked({
        item: { itemId: '1', catalog: Catalog.TopazComponent, annotationGroupId: 'AN_123' },
      });

      expect(component.showAssemblyTakeoffPanel).toEqual(false);
      expect(component.showLibraryTakeoffPanel).toEqual(true);
      expect(component.showAssemblyTakeoffPanel).toEqual(false);
      expect(libraryTakeoffFacade.takeoffRecommendedLibraryContent).toHaveBeenCalledWith(Catalog.TopazComponent, '1', {
        id: 'AN_123',
      });
      expect(mockStateService.setCurrentAnnotationGroup).toHaveBeenCalledWith({ id: 'AN_123' });
    });

    it(`should show the assembly takeoff panel, close any other open panels, set the current annotation group
      and emit the takeoffRecommendedEstimateAssembly action when the item selected is an estimate assembly item`, () => {
      const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
      const estimateAssembliesTakeoffFacade = TestBed.inject(EstimateAssembliesTakeoffFacade);
      jest.spyOn(estimateAssembliesTakeoffFacade, 'takeoffRecommendedEstimateAssembly');
      const mockAnnotationGroups = [{ id: 'AN_123' }];

      mockStateService.annotationGroups$ = of(<any>mockAnnotationGroups);
      jest.spyOn(mockStateService, 'setCurrentAnnotationGroup');
      component.showLibraryTakeoffPanel = true;
      component.showAssemblyTakeoffPanel = false;
      component.showCustomTakeoffPanel = false;

      component.onTakeoffClicked({
        item: { itemId: '1', catalog: Catalog.EstimateAssembly, annotationGroupId: 'AN_123' },
      });

      expect(component.showLibraryTakeoffPanel).toEqual(false);
      expect(component.showAssemblyTakeoffPanel).toEqual(true);
      expect(libraryTakeoffFacade.takeoffRecommendedLibraryContent).toHaveBeenCalledWith(Catalog.TopazComponent, '1', {
        id: 'AN_123',
      });
      expect(mockStateService.setCurrentAnnotationGroup).toHaveBeenCalledWith({ id: 'AN_123' });
    });

    it(`should show the custom takeoff panel, close any other open panels, set the current annotation group
      and emit the takeoffRecommendedCustomItem action when the item selected is an estimate item`, () => {
      const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
      const customItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
      jest.spyOn(customItemsTakeoffFacade, 'takeoffRecommendedCustomItem');
      const mockAnnotationGroups = [
        {
          id: 'id',
          annotations: [<Annotation>{ id: '111', type: 'circle' }],
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: 'estimateLineItemId',
        } as AnnotationGroup,
      ];

      mockStateService.annotationGroups$ = of(<any>mockAnnotationGroups);
      jest.spyOn(mockStateService, 'setCurrentAnnotationGroup');
      component.showLibraryTakeoffPanel = false;
      component.showAssemblyTakeoffPanel = false;
      component.showCustomTakeoffPanel = true;

      component.onTakeoffClicked({
        item: { itemId: '1', catalog: Catalog.Custom, annotationGroupId: 'AN_123' },
      });

      expect(component.showCustomTakeoffPanel).toEqual(true);
      expect(libraryTakeoffFacade.takeoffRecommendedLibraryContent).toHaveBeenCalledWith(Catalog.TopazComponent, '1', {
        id: 'AN_123',
      });
      expect(mockStateService.setCurrentAnnotationGroup).toHaveBeenCalledWith({ id: 'AN_123' });
    });

    [Catalog.Assemblies, Catalog.AssemblyLibrary].forEach((catalog) => {
      it(`should show the assembly takeoff panel, close any other open panels, set the current annotation group
        and emit the takeoffRecommendedAssembly action when the item selected is an assembly`, () => {
        const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
        const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
        jest.spyOn(assemblyTakeoffFacade, 'takeoffRecommendedAssembly');
        const mockAnnotationGroups = [{ id: 'AN_123' }];

        mockStateService.annotationGroups$ = of(<any>mockAnnotationGroups);
        jest.spyOn(mockStateService, 'setCurrentAnnotationGroup');
        component.showLibraryTakeoffPanel = true;
        component.showAssemblyTakeoffPanel = false;
        component.showCustomTakeoffPanel = false;

        component.onTakeoffClicked({
          item: { itemId: '1', catalog: catalog, annotationGroupId: 'AN_123' },
        });

        expect(component.showLibraryTakeoffPanel).toEqual(false);
        expect(component.showAssemblyTakeoffPanel).toEqual(true);
        expect(assemblyTakeoffFacade.takeoffRecommendedAssembly).toHaveBeenCalledWith(catalog, '1', { id: 'AN_123' });
        expect(mockStateService.setCurrentAnnotationGroup).toHaveBeenCalledWith({ id: 'AN_123' });
      });
    });

    [Catalog.BuildingData, Catalog.Luckins].forEach((catalog) => {
      it(`should default without calling if not a known catalog`, () => {
        const mockStateService = TestBed.inject(TakeoffRecommendedFeatureStateServiceInterface);
        const estimateAssembliesTakeoffFacade = TestBed.inject(EstimateAssembliesTakeoffFacade);
        jest.spyOn(estimateAssembliesTakeoffFacade, 'takeoffRecommendedEstimateAssembly');
        const mockAnnotationGroups = [{ id: 'AN_123' }];

        mockStateService.annotationGroups$ = of(<any>mockAnnotationGroups);
        jest.spyOn(mockStateService, 'setCurrentAnnotationGroup');
        component.showLibraryTakeoffPanel = true;
        component.showAssemblyTakeoffPanel = true;
        component.showCustomTakeoffPanel = true;

        component.onTakeoffClicked({
          item: { itemId: '1', catalog: catalog, annotationGroupId: 'AN_123' },
        });

        expect(component.showLibraryTakeoffPanel).toEqual(false);
        expect(component.showAssemblyTakeoffPanel).toEqual(false);
        expect(component.showCustomTakeoffPanel).toEqual(false);
      });
    });
  });

  describe('resetShowTakeoffPanel', () => {
    it('should be called when takeoff is clicked', () => {
      const resetShowTakeoffPanelSpy = jest.spyOn(component, 'resetShowTakeoffPanel');

      component.onTakeoffClicked({
        item: { itemId: '1', catalog: Catalog.TopazComponent, annotationGroupId: 'AN_123' },
      });

      expect(resetShowTakeoffPanelSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const unsubscribeSpy = jest.spyOn(component.destroyed$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
