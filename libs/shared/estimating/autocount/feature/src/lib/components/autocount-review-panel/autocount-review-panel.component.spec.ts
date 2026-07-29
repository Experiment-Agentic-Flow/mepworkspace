import { TemplateRef, provideZoneChangeDetection, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DxSwitchComponent } from 'devextreme-angular';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { Layer } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContext,
  AutocountContextType,
  AutocountReviewPanelData,
  Match,
  MatchExtended,
  MatchSelection,
  PatternSymbolCategory,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import {
  DxSliderTestDoubleComponent,
  DxTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, NEVER, of } from 'rxjs';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutoCountEditableCategoryComponent } from '../autocount-editable-category/autocount-editable-category.component';
import { AutoCountEditableNameComponent } from '../autocount-editable-name/autocount-editable-name.component';
import { AutocountWorkspaceSelectionComponent } from '../autocount-workspace-selection/autocount-workspace-selection.component';
import { SegmentedToggleButtonComponent } from '@hcworkspace/shared/user-interface/segmented-toggle-button';
import { AutocountReviewPanelComponent } from './autocount-review-panel.component';

describe('AutocountReviewPanelComponent', () => {
  let component: AutocountReviewPanelComponent;
  let fixture: ComponentFixture<AutocountReviewPanelComponent>;
  let autocountFacade: AutocountFacade;
  let layersFacade: LayersFacade;
  let logger: Logger;
  let schedulesApi: SchedulesApi;
  let estimatesApi: EstimatesApi;
  let searchResultService: SearchResultService;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let stylesFacade: StylesFacade;
  let drawingApi: DrawingsApi;
  let mepDialogService: MepDialogService;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade, {
      activeDrawingSearches: signal([]),
      activeContext: signal({ type: AutocountContextType.None } as AutocountContext),
      selectedSearch: signal(undefined),
      reviewDraft: signal({ styleId: null, layerId: null }),
      activeContext$: EMPTY,
      uncountedMatches$: EMPTY,
      areAllUncountedMatchesSelected$: EMPTY,
      isAnyUncountedMatchSelected$: EMPTY,
      matchSelections$: EMPTY,
      reviewPanelData: signal(null),
      symbolLibraryEnabled: signal(false),
    });
    spyOnAllFunctions(autocountFacade);
    jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(false);

    drawingApi = MockService(DrawingsApi, {
      selectedDrawing: signal({ pngPath: 'drawing-url' } as Drawing),
    });

    logger = MockService(Logger, {
      track: jest.fn().mockName('track').mockImplementation(),
    });

    stylesFacade = MockService(StylesFacade, {
      jobStyles: signal([]),
      activeStyleId: signal('active-style-id'),
      companyStyles$: NEVER,
    });

    layersFacade = MockService(LayersFacade, {
      activeLayer$: of({ id: 'layerId', name: 'layerName' } as Layer),
      activeLayerId: signal('layerId'),
    });

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    mepDialogService = MockService(MepDialogService);

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiSymbolLibrary: signal(false),
      aiTakeoffDesignations: signal(false),
    });

    schedulesApi = MockService(SchedulesApi, {
      schedulesLoaded: signal(false),
      loadedSchedules: signal([]),
      loadSchedules: jest.fn(),
    });
    spyOnAllFunctions(schedulesApi);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimate-id'),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
      ],
      declarations: [
        AutocountReviewPanelComponent,
        MockComponent(StyleSelectorComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(AutoCountEditableCategoryComponent),
        MockComponent(AutoCountEditableNameComponent),
        MockComponent(AutocountWorkspaceSelectionComponent),
        MockComponent(SegmentedToggleButtonComponent),
        MockComponent(DxSwitchComponent),
        DxSliderTestDoubleComponent,
        DxTooltipTestDoubleComponent,
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: DrawingsApi, useValue: drawingApi },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: Logger, useValue: logger },
        { provide: SearchResultService, useValue: searchResultService },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: SchedulesApi, useValue: schedulesApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // making sure we don't reuse values from a previous test
    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputs: { primarySearchId: string; subSearchId: string }) {
    fixture = TestBed.createComponent(AutocountReviewPanelComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('primarySearchId', inputs.primarySearchId);
    fixture.componentRef.setInput('subSearchId', inputs.subSearchId);

    fixture.detectChanges();
    return component;
  }

  describe('init', () => {
    let searchResult: SearchResult;
    let matches: Match[];

    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match2',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match3',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match4',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
      ];

      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAutomated: false,
        isAutoScheduleDetection: false,
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: matches,
        rotations: [],
        styleId: null,
        layerId: null,
        subSearches: [],
        totalCounted: 0,
      } as SearchResult;
    });

    it('should set selectedAutoCountStyleId as the active style id of the drawing if it is not set on search', () => {
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('active_style_id'));
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));

      createComponent({ primarySearchId: searchResult.searchId, subSearchId: undefined });

      expect(component.selectedAutoCountStyleId()).toEqual('active_style_id');
    });

    it('should set selectedAutoCountLayerId as the active layer of the drawing if it is not on search', () => {
      const expectedLayerId = 'expectedLayerId';
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal(expectedLayerId));
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));

      createComponent({ primarySearchId: searchResult.searchId, subSearchId: undefined });

      expect(component.selectedAutoCountLayerId()).toEqual(expectedLayerId);
    });

    it('should set selectedAutoCountLayerId and selectedAutoCountStyleId as layerId and styleId from search', () => {
      const layerId = 'new-layerId';
      const styleId = 'new-styleId';

      searchResult.layerId = layerId;
      searchResult.styleId = styleId;

      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));

      createComponent({ primarySearchId: searchResult.searchId, subSearchId: undefined });

      expect(component.selectedAutoCountLayerId()).toEqual(layerId);
      expect(component.selectedAutoCountStyleId()).toEqual(styleId);
    });

    it('should prefer the draft style and layer over search and active defaults', () => {
      jest
        .spyOn(autocountFacade, 'reviewDraft')
        .mockImplementation(signal({ styleId: 'draft-style-id', layerId: 'draft-layer-id' }));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('active-style-id'));
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('active-layer-id'));
      searchResult.layerId = 'search-layer-id';
      searchResult.styleId = 'search-style-id';
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));

      createComponent({ primarySearchId: searchResult.searchId, subSearchId: undefined });

      expect(component.selectedAutoCountLayerId()).toEqual('draft-layer-id');
      expect(component.selectedAutoCountStyleId()).toEqual('draft-style-id');
    });

    it('should set the subSearchResult as searchResult when subSearchId is defined', () => {
      const subSearchId = 'subSearchId';
      const subSearchResult: SearchResult = {
        searchId: subSearchId,
        name: 'subSearchResult_name',
        matches: [
          {
            centerX: 10,
            centerY: 12,
            className: 'subSearchMatchClassName',
          },
        ],
      } as SearchResult;

      searchResult.subSearches = [subSearchResult];
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));

      createComponent({ primarySearchId: searchResult.searchId, subSearchId: subSearchId });

      expect(component.searchResult().searchId).toEqual(subSearchId);
    });

    it('should update matches when autocount is initialized for the first time', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);

      createComponent({ primarySearchId: searchResult.searchId, subSearchId: undefined });

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: '_searchId_', className: 'match1', selected: true },
        { searchId: '_searchId_', className: 'match2', selected: true },
      ] as MatchSelection[]);
    });

    it('should not reset selected matches when the store already has selections for the current search', () => {
      // Arrange
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([searchResult]));
      autocountFacade.matchSelections$ = of([
        { searchId: searchResult.searchId, className: 'match1', selected: false },
      ] as MatchSelection[]);
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: false } as MatchExtended,
      ] as MatchExtended[]);

      // Act
      createComponent({ primarySearchId: searchResult.searchId, subSearchId: undefined });

      // Assert
      expect(autocountFacade.updateSelectedMatches).not.toHaveBeenCalled();
    });
  });

  describe('onSelectedAutoCountStyleChanged', () => {
    it('should set selectedAutoCountStyleId when onSelectedAutoCountStyleChanged() is called', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', name: 'search-name', matches: [], subSearches: [] } as SearchResult])
        );
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      createComponent({
        primarySearchId: 'search-id',
        subSearchId: undefined,
      }).onSelectedAutoCountStyleChanged('id-1');
      expect(component.selectedAutoCountStyleId()).toEqual('id-1');
      expect(autocountFacade.saveStyleAndLayerId).toHaveBeenCalledWith('search-id', 'id-1', 'layer-id');
    });

    it('should not save when the selected search cannot be resolved', () => {
      createComponent({
        primarySearchId: 'search-id',
        subSearchId: undefined,
      }).onSelectedAutoCountStyleChanged('id-1');

      expect(autocountFacade.saveStyleAndLayerId).not.toHaveBeenCalled();
    });
  });

  describe('onSelectedAutoCountLayerChanged', () => {
    it('should set selectedAutoCountLayer and default style when onSelectedAutoCountLayerChanged() is called', () => {
      const selectedLayer = {
        id: 'id-1',
        name: 'layer',
        estimateId: 'estimateId',
        styleId: 'styleId',
      };
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', name: 'search-name', matches: [], subSearches: [] } as SearchResult])
        );
      createComponent({
        primarySearchId: 'search-id',
        subSearchId: undefined,
      }).onSelectedAutoCountLayerChanged(selectedLayer);
      expect(component.selectedAutoCountStyleId()).toEqual('styleId');
      expect(component.selectedAutoCountLayerId()).toEqual('id-1');
      expect(autocountFacade.saveStyleAndLayerId).toHaveBeenCalledWith('search-id', 'styleId', 'id-1');
    });

    it('should set selectedAutoCountLayer and not change selected style when onSelectedAutoCountLayerChanged() is called', () => {
      const selectedLayer = { id: 'id-1', name: 'layer', estimateId: 'estimateId' };
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', name: 'search-name', matches: [], subSearches: [] } as SearchResult])
        );
      component = createComponent({
        primarySearchId: 'search-id',
        subSearchId: undefined,
      });
      component.selectedAutoCountStyleId.set('styleId2');
      component.onSelectedAutoCountLayerChanged(selectedLayer);

      expect(component.selectedAutoCountStyleId()).toEqual('styleId2');
      expect(component.selectedAutoCountLayerId()).toEqual(selectedLayer.id);
      expect(autocountFacade.saveStyleAndLayerId).toHaveBeenCalledWith('search-id', 'styleId2', 'id-1');
    });

    it('should not save when the selected search cannot be resolved', () => {
      const selectedLayer = { id: 'id-1', name: 'layer', estimateId: 'estimateId' };

      createComponent({
        primarySearchId: 'search-id',
        subSearchId: undefined,
      }).onSelectedAutoCountLayerChanged(selectedLayer);

      expect(autocountFacade.saveStyleAndLayerId).not.toHaveBeenCalled();
    });

    it('should save the active style when changing layer without a layer default style', () => {
      const selectedLayer = { id: 'id-2', name: 'layer', estimateId: 'estimateId' };
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', name: 'search-name', matches: [], subSearches: [] } as SearchResult])
        );
      createComponent({
        primarySearchId: 'search-id',
        subSearchId: undefined,
      }).onSelectedAutoCountLayerChanged(selectedLayer);

      expect(component.selectedAutoCountLayerId()).toEqual(selectedLayer.id);
      expect(autocountFacade.saveStyleAndLayerId).toHaveBeenCalledWith('search-id', 'active-style-id', 'id-2');
    });
  });

  describe('onClose', () => {
    it('should emit close', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.close, 'emit');

      component.onClose();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onDrawAndContinue', () => {
    it('should draw selected matches from primary search', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Recepticle' } as SearchResult,
          ] as SearchResult[])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(createComponent({ primarySearchId: 'search-id', subSearchId: undefined }), 'selectAll');

      component.onDrawAndContinue();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'search-id',
        sourceName: 'Recepticle',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        addingMissedSymbols: false,
        annotationDescription: 'Recepticle',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should draw selected matches and update style and layer if style and layer are different on primary search', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult] as SearchResult[]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(createComponent({ primarySearchId: 'search-id', subSearchId: undefined }), 'selectAll');

      component.onDrawAndContinue();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'search-id',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        sourceName: undefined,
        addingMissedSymbols: false,
        annotationDescription: undefined,
      });
      expect(autocountFacade.patchSearch).toHaveBeenCalledWith('search-id', {
        layerId: 'layer-id',
        styleId: 'style-id',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should draw selected matches and update subSearch with the selected style when style is not present in subSearch', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            subSearches: [{ searchId: 'subSearch-id', layerId: 'layer-id' } as SearchResult] as SearchResult[],
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      createComponent({ primarySearchId: 'search-id', subSearchId: 'subSearch-id' });
      jest.spyOn(component, 'selectAll');
      component.onSelectedAutoCountStyleChanged('style-id');
      component.onDrawAndContinue();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'subSearch-id',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        sourceName: undefined,
        addingMissedSymbols: false,
        annotationDescription: undefined,
      });
      expect(autocountFacade.patchSubSearch).toHaveBeenCalledWith('search-id', 'subSearch-id', {
        styleId: 'style-id',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should draw selected matches and update layer on subSearch when layer is not present', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            subSearches: [{ searchId: 'subSearch-id', styleId: 'style-id' } as SearchResult] as SearchResult[],
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      createComponent({ primarySearchId: 'search-id', subSearchId: 'subSearch-id' });
      jest.spyOn(component, 'selectAll');
      component.onSelectedAutoCountLayerChanged({ id: 'layer-id' } as Layer);
      component.onDrawAndContinue();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'subSearch-id',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        sourceName: undefined,
        addingMissedSymbols: false,
        annotationDescription: undefined,
      });
      expect(autocountFacade.patchSubSearch).toHaveBeenCalledWith('search-id', 'subSearch-id', {
        layerId: 'layer-id',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should draw selected matches but not update subSearch with the selected style when style and layer are already present in subSearch', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            subSearches: [
              {
                searchId: 'subSearch-id',
                styleId: 'style-id',
                layerId: 'layer-id',
                name: 'recepticle',
              } as SearchResult,
            ] as SearchResult[],
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      createComponent({ primarySearchId: 'search-id', subSearchId: 'subSearch-id' });
      jest.spyOn(component, 'selectAll');
      component.onDrawAndContinue();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'subSearch-id',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        sourceName: 'recepticle',
        addingMissedSymbols: false,
        annotationDescription: undefined,
      });
      expect(autocountFacade.patchSubSearch).not.toHaveBeenCalled();
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should do nothing if there are no selected matches', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult] as SearchResult[]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: false } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: false } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'selectAll');
      component.onDrawAndContinue();

      expect(autocountFacade.drawAndSaveSearchResults).not.toHaveBeenCalled();
      expect(autocountFacade.patchSearch).not.toHaveBeenCalled();
      expect(component.selectAll).not.toHaveBeenCalledWith(false);
    });

    it('should commit pending symbols before drawing selected matches', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Recepticle' } as SearchResult,
          ] as SearchResult[])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.AddingMissedSymbols } as AutocountContext));
      jest.spyOn(createComponent({ primarySearchId: 'search-id', subSearchId: undefined }), 'selectAll');

      component.onDrawAndContinue();

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalledBefore(
        autocountFacade.drawAndSaveSearchResults as jest.Mock
      );
      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'search-id',
        sourceName: 'Recepticle',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        addingMissedSymbols: false,
        annotationDescription: 'Recepticle',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should not toggle adding missed symbols context if it was not active', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Recepticle' } as SearchResult,
          ] as SearchResult[])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.ReviewingOnDrawing } as AutocountContext));
      jest.spyOn(createComponent({ primarySearchId: 'search-id', subSearchId: undefined }), 'selectAll');

      component.onDrawAndContinue();

      expect(autocountFacade.toggleAddingMissedSymbols).not.toHaveBeenCalled();
      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'search-id',
        sourceName: 'Recepticle',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        addingMissedSymbols: false,
        annotationDescription: 'Recepticle',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
    });

    it('should not create AI symbols if the "addToAILibrary" flag is false', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Recepticle' } as SearchResult,
          ] as SearchResult[])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));

      jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(false);

      component.onDrawAndContinue();

      expect(autocountFacade.createAISymbols).not.toHaveBeenCalled();
    });

    it('should create AI symbols for defined category if the "addToAILibrary" flag is true', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        {
          className: 'match1',
          confidence: 0.8,
          selected: true,
          centerX: 1,
          centerY: 1,
          width: 1,
          height: 1,
        } as MatchExtended,
        {
          className: 'match2',
          confidence: 0.9,
          selected: true,
          centerX: 2,
          centerY: 2,
          width: 2,
          height: 2,
        } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));

      jest.spyOn(drawingApi, 'selectedDrawing').mockImplementation(signal({ pngPath: 'drawing-url' } as Drawing));

      jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(true);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onDrawAndContinue();

      expect(autocountFacade.createAISymbols).toHaveBeenCalledWith({
        className: 'Receptacle',
        category: PatternSymbolCategory.Communications,
        drawingUrl: 'drawing-url',
        bBoxes: [
          { centerX: 1, centerY: 1, width: 1, height: 1 },
          { centerX: 2, centerY: 2, width: 2, height: 2 },
        ],
      });
    });

    it('should create AI symbols for undefined category if the "addToAILibrary" flag is true', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            category: undefined,
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        {
          className: 'match1',
          confidence: 0.8,
          selected: true,
          centerX: 1,
          centerY: 1,
          width: 1,
          height: 1,
        } as MatchExtended,
        {
          className: 'match2',
          confidence: 0.9,
          selected: true,
          centerX: 2,
          centerY: 2,
          width: 2,
          height: 2,
        } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));

      jest.spyOn(drawingApi, 'selectedDrawing').mockImplementation(signal({ pngPath: 'drawing-url' } as Drawing));

      jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(true);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onDrawAndContinue();

      expect(autocountFacade.createAISymbols).toHaveBeenCalledWith({
        className: 'Receptacle',
        category: undefined,
        drawingUrl: 'drawing-url',
        bBoxes: [
          { centerX: 1, centerY: 1, width: 1, height: 1 },
          { centerX: 2, centerY: 2, width: 2, height: 2 },
        ],
      });
    });

    it('should track custom event called "AutoCountDrawResults" with parameters: type, category, search name an numberOfDrawResults', () => {
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ])
      );

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndContinue();

      expect(logger.track).toHaveBeenCalledWith('AutoCountDrawResults', {
        type: 'Manual',
        category: PatternSymbolCategory.Communications,
        searchName: 'Receptacle',
        numberOfDrawResults: 2,
      });

      (logger.track as jest.Mock).mockClear();
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            isAutomated: true,
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ])
      );
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndContinue();

      expect(logger.track).toHaveBeenCalledWith('AutoCountDrawResults', {
        type: 'Generic symbol recognition (AI)',
        category: PatternSymbolCategory.Communications,
        searchName: 'Receptacle',
        numberOfDrawResults: 2,
      });

      (logger.track as jest.Mock).mockClear();
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            isAutomated: true,
            isAutoScheduleDetection: true,
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ])
      );
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndContinue();

      expect(logger.track).toHaveBeenCalledWith('AutoCountDrawResults', {
        type: 'Schedule search (AI)',
        category: PatternSymbolCategory.Communications,
        searchName: 'Receptacle',
        numberOfDrawResults: 2,
      });
    });
  });

  describe('onDrawAndClose', () => {
    it('should draw selected matches and emit close', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'recepticle' } as SearchResult,
          ] as SearchResult[])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'selectAll');
      jest.spyOn(component.close, 'emit');
      component.onDrawAndClose();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'search-id',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        sourceName: 'recepticle',
        addingMissedSymbols: false,
        annotationDescription: 'recepticle',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should draw selected matches and update style and layer if style and layer are different on primary search', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult] as SearchResult[]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'selectAll');
      jest.spyOn(component.close, 'emit');
      component.onDrawAndClose();

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith({
        searchId: 'search-id',
        matches: [
          { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
          { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
        ] as MatchExtended[],
        style: { id: 'style-id' } as Style,
        layerId: 'layer-id',
        sourceName: undefined,
        addingMissedSymbols: false,
        annotationDescription: undefined,
      });
      expect(autocountFacade.patchSearch).toHaveBeenCalledWith('search-id', {
        layerId: 'layer-id',
        styleId: 'style-id',
      });
      expect(component.selectAll).toHaveBeenCalledWith(false);
      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should not create AI symbols if the "addToAILibrary" flag is false', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Recepticle' } as SearchResult,
          ] as SearchResult[])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));

      jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(false);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndContinue();

      expect(autocountFacade.createAISymbols).not.toHaveBeenCalled();
    });

    it('should create AI symbols for defined category if the "addToAILibrary" flag is true', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        {
          className: 'match1',
          confidence: 0.8,
          selected: true,
          centerX: 1,
          centerY: 1,
          width: 1,
          height: 1,
        } as MatchExtended,
        {
          className: 'match2',
          confidence: 0.9,
          selected: true,
          centerX: 2,
          centerY: 2,
          width: 2,
          height: 2,
        } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));

      jest.spyOn(drawingApi, 'selectedDrawing').mockImplementation(signal({ pngPath: 'drawing-url' } as Drawing));

      jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(true);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onDrawAndContinue();

      expect(autocountFacade.createAISymbols).toHaveBeenCalledWith({
        className: 'Receptacle',
        category: PatternSymbolCategory.Communications,
        drawingUrl: 'drawing-url',
        bBoxes: [
          { centerX: 1, centerY: 1, width: 1, height: 1 },
          { centerX: 2, centerY: 2, width: 2, height: 2 },
        ],
      });
    });

    it('should create AI symbols for undefined category if the "addToAILibrary" flag is true', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            category: undefined,
          } as SearchResult,
        ] as SearchResult[])
      );
      autocountFacade.uncountedMatches$ = of([
        {
          className: 'match1',
          confidence: 0.8,
          selected: true,
          centerX: 1,
          centerY: 1,
          width: 1,
          height: 1,
        } as MatchExtended,
        {
          className: 'match2',
          confidence: 0.9,
          selected: true,
          centerX: 2,
          centerY: 2,
          width: 2,
          height: 2,
        } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));

      jest.spyOn(drawingApi, 'selectedDrawing').mockImplementation(signal({ pngPath: 'drawing-url' } as Drawing));

      jest.spyOn(autocountFacade, 'symbolLibraryEnabled').mockReturnValue(true);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onDrawAndContinue();

      expect(autocountFacade.createAISymbols).toHaveBeenCalledWith({
        className: 'Receptacle',
        category: undefined,
        drawingUrl: 'drawing-url',
        bBoxes: [
          { centerX: 1, centerY: 1, width: 1, height: 1 },
          { centerX: 2, centerY: 2, width: 2, height: 2 },
        ],
      });
    });

    it('should track custom event called "AutoCountDrawResults" with parameters: type, category, search name an numberOfDrawResults', () => {
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match2', confidence: 0.9, selected: true } as MatchExtended,
      ] as MatchExtended[]);

      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ])
      );

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndClose();

      expect(logger.track).toHaveBeenCalledWith('AutoCountDrawResults', {
        type: 'Manual',
        category: PatternSymbolCategory.Communications,
        searchName: 'Receptacle',
        numberOfDrawResults: 2,
      });

      (logger.track as jest.Mock).mockClear();
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            isAutomated: true,
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ])
      );
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndClose();

      expect(logger.track).toHaveBeenCalledWith('AutoCountDrawResults', {
        type: 'Generic symbol recognition (AI)',
        category: PatternSymbolCategory.Communications,
        searchName: 'Receptacle',
        numberOfDrawResults: 2,
      });

      (logger.track as jest.Mock).mockClear();
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            styleId: 'style-id',
            layerId: 'layer-id',
            name: 'Receptacle',
            isAutomated: true,
            isAutoScheduleDetection: true,
            category: PatternSymbolCategory.Communications,
          } as SearchResult,
        ])
      );
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.onDrawAndClose();

      expect(logger.track).toHaveBeenCalledWith('AutoCountDrawResults', {
        type: 'Schedule search (AI)',
        category: PatternSymbolCategory.Communications,
        searchName: 'Receptacle',
        numberOfDrawResults: 2,
      });
    });
  });

  describe('selectAll', () => {
    it('should select all uncounted matches if given state is true', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id', confidence: 0.8 } as SearchResult] as SearchResult[]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: false } as MatchExtended,
        { className: 'match2', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match3', confidence: 0.8, selected: false } as MatchExtended,
      ] as MatchExtended[]);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.selectAll(true);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'match1', selected: true },
        { searchId: 'search-id', className: 'match2', selected: true },
        { searchId: 'search-id', className: 'match3', selected: true },
      ] as MatchSelection[]);
    });

    it('should deselect all uncounted matches if given state is false', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id', confidence: 0.8 } as SearchResult] as SearchResult[]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: false } as MatchExtended,
        { className: 'match2', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match3', confidence: 0.8, selected: false } as MatchExtended,
      ] as MatchExtended[]);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.selectAll(false);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'match1', selected: false },
        { searchId: 'search-id', className: 'match2', selected: false },
        { searchId: 'search-id', className: 'match3', selected: false },
      ] as MatchSelection[]);
    });
  });

  describe('onChangedSearchConfidence', () => {
    it('should update selected matches and cancel the previous call if another call is made in a short amount of time', fakeAsync(() => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id', confidence: 0.8 } as SearchResult] as SearchResult[]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.6, selected: false } as MatchExtended,
        { className: 'match2', confidence: 0.8, selected: true } as MatchExtended,
        { className: 'match3', confidence: 0.8, selected: false } as MatchExtended,
      ] as MatchExtended[]);

      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      (autocountFacade.updateSelectedMatches as jest.Mock).mockReset();

      component.onChangedSearchConfidence(90);

      tick(150);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'match1', selected: false },
        { searchId: 'search-id', className: 'match2', selected: false },
        { searchId: 'search-id', className: 'match3', selected: false },
      ] as MatchSelection[]);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledTimes(1);

      component.onChangedSearchConfidence(100);
      component.onChangedSearchConfidence(70);

      tick(150);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith([
        { searchId: 'search-id', className: 'match1', selected: false },
        { searchId: 'search-id', className: 'match2', selected: true },
        { searchId: 'search-id', className: 'match3', selected: true },
      ] as MatchSelection[]);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledTimes(2);
    }));
  });

  describe('toggleAddToAILibrary', () => {
    it('should toggle addToAILibrary from true to false', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.toggleAddToAILibrary();

      expect(component.addToAILibrary).toBe(false);
    });

    it('should toggle addToAILibrary from false to true', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      component.addToAILibrary = false;

      component.toggleAddToAILibrary();

      expect(component.addToAILibrary).toBe(true);
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should call deleteSelectedMatches on facade when deletion is confirmed', () => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) } as any);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.deleteSelectedMatches();

      expect(autocountFacade.deleteSelectedMatches).toHaveBeenCalled();
    });

    it('should not call deleteSelectedMatches on facade when deletion is cancelled', () => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) } as any);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.deleteSelectedMatches();

      expect(autocountFacade.deleteSelectedMatches).not.toHaveBeenCalled();
    });
  });

  describe('onToggleAddingMissedSymbols', () => {
    it('should toggle adding missed symbols when value changes from false to true', () => {
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.None } as AutocountContext));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onToggleAddingMissedSymbols({ value: true });

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
    });

    it('should toggle adding missed symbols when value changes from true to false', () => {
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.AddingMissedSymbols } as AutocountContext));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onToggleAddingMissedSymbols({ value: false });

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
    });

    it('should not toggle adding missed symbols when value already matches the current context', () => {
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.AddingMissedSymbols } as AutocountContext));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onToggleAddingMissedSymbols({ value: true });

      expect(autocountFacade.toggleAddingMissedSymbols).not.toHaveBeenCalled();
    });

    it('should not toggle adding missed symbols when value is undefined', () => {
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.None } as AutocountContext));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onToggleAddingMissedSymbols({});

      expect(autocountFacade.toggleAddingMissedSymbols).not.toHaveBeenCalled();
    });
  });

  describe('toggleAddingMissedSymbolsFromLabel', () => {
    it('should call onToggleAddingMissedSymbols with true when switch value is false', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'onToggleAddingMissedSymbols');
      component['addingMissedSymbolsSwitch'] = { value: false } as any;

      component.toggleAddingMissedSymbolsFromLabel();

      expect(component.onToggleAddingMissedSymbols).toHaveBeenCalledWith({ value: true });
    });

    it('should call onToggleAddingMissedSymbols with false when switch value is true', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'onToggleAddingMissedSymbols');
      component['addingMissedSymbolsSwitch'] = { value: true } as any;

      component.toggleAddingMissedSymbolsFromLabel();

      expect(component.onToggleAddingMissedSymbols).toHaveBeenCalledWith({ value: false });
    });
  });

  describe('selectedMatchesCount', () => {
    it('should return the count of selected uncounted matches', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', selected: true } as MatchExtended,
        { className: 'match2', selected: false } as MatchExtended,
        { className: 'match3', selected: true } as MatchExtended,
      ] as MatchExtended[]);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      expect(component.selectedMatchesCount()).toBe(2);
    });

    it('should return 0 when no matches are selected', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', selected: false } as MatchExtended,
      ] as MatchExtended[]);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      expect(component.selectedMatchesCount()).toBe(0);
    });
  });

  describe('totalMatchesCount', () => {
    it('should return the total count of uncounted matches', () => {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult]));
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', selected: true } as MatchExtended,
        { className: 'match2', selected: false } as MatchExtended,
        { className: 'match3', selected: true } as MatchExtended,
      ] as MatchExtended[]);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      expect(component.totalMatchesCount()).toBe(3);
    });

    it('should return 0 when there are no uncounted matches', () => {
      autocountFacade.uncountedMatches$ = of([] as MatchExtended[]);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      expect(component.totalMatchesCount()).toBe(0);
    });
  });

  describe('addingMissedSymbols$', () => {
    it('should emit true when active context is AddingMissedSymbols', fakeAsync(() => {
      autocountFacade.activeContext$ = of({ type: AutocountContextType.AddingMissedSymbols } as AutocountContext);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      let result: boolean;
      component.addingMissedSymbols$.subscribe((value) => (result = value));
      tick(10);

      expect(result).toBe(true);
    }));

    it('should emit false when active context is not AddingMissedSymbols', fakeAsync(() => {
      autocountFacade.activeContext$ = of({ type: AutocountContextType.None } as AutocountContext);
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      let result: boolean;
      component.addingMissedSymbols$.subscribe((value) => (result = value));
      tick(10);

      expect(result).toBe(false);
    }));
  });

  describe('isReviewingOnDrawing', () => {
    it('should return true when context is ReviewingOnDrawing', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.ReviewingOnDrawing } as AutocountContext));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isReviewingOnDrawing()).toBe(true);
    });

    it('should return true when context is AddingMissedSymbols', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.AddingMissedSymbols } as AutocountContext));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isReviewingOnDrawing()).toBe(true);
    });

    it('should return false when context is ReviewingInGrid', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.ReviewingInGrid } as AutocountContext));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isReviewingOnDrawing()).toBe(false);
    });

    it('should return false when context is None', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeContext')
        .mockImplementation(signal({ type: AutocountContextType.None } as AutocountContext));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isReviewingOnDrawing()).toBe(false);
    });
  });

  describe('reviewInGrid output', () => {
    it('should emit when reviewInGrid is emitted', () => {
      // Arrange
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewInGrid, 'emit');

      // Act
      component.reviewInGrid.emit();

      // Assert
      expect(component.reviewInGrid.emit).toHaveBeenCalled();
    });
  });

  describe('reviewOnDrawing output', () => {
    it('should emit when reviewOnDrawing is emitted', () => {
      // Arrange
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewOnDrawing, 'emit');

      // Act
      component.reviewOnDrawing.emit();

      // Assert
      expect(component.reviewOnDrawing.emit).toHaveBeenCalled();
    });
  });

  describe('onReviewInGrid', () => {
    it('should emit reviewInGrid when called', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', layerId: 'layer-id', styleId: 'style-id' } as SearchResult])
        );
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewInGrid, 'emit');

      // Act
      component.onReviewInGrid();

      // Assert
      expect(component.reviewInGrid.emit).toHaveBeenCalled();
    });

    it('should not patch style or layer when switching to review in grid even when they differ from search', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult]));
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewInGrid, 'emit');

      // Act
      component.onReviewInGrid();

      // Assert
      expect(autocountFacade.patchSearch).not.toHaveBeenCalled();
      expect(component.reviewInGrid.emit).toHaveBeenCalled();
    });

    it('should not patch search before emitting reviewInGrid when layer and style already match the search', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', layerId: 'layer-id', styleId: 'style-id' } as SearchResult])
        );
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewInGrid, 'emit');

      // Act
      component.onReviewInGrid();

      // Assert
      expect(autocountFacade.patchSearch).not.toHaveBeenCalled();
      expect(component.reviewInGrid.emit).toHaveBeenCalled();
    });

    it('should not patch sub-search style or layer when switching to review in grid', () => {
      // Arrange
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            subSearches: [{ searchId: 'sub-search-id' } as SearchResult],
          } as SearchResult,
        ])
      );
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: 'sub-search-id' });
      jest.spyOn(component.reviewInGrid, 'emit');

      // Act
      component.onReviewInGrid();

      // Assert
      expect(autocountFacade.patchSubSearch).not.toHaveBeenCalled();
      expect(component.reviewInGrid.emit).toHaveBeenCalled();
    });
  });

  describe('onReviewOnDrawing', () => {
    it('should emit reviewOnDrawing when called', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', layerId: 'layer-id', styleId: 'style-id' } as SearchResult])
        );
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewOnDrawing, 'emit');

      // Act
      component.onReviewOnDrawing();

      // Assert
      expect(component.reviewOnDrawing.emit).toHaveBeenCalled();
    });

    it('should not patch style or layer when switching to review on drawing even when they differ from search', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(signal([{ searchId: 'search-id' } as SearchResult]));
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewOnDrawing, 'emit');

      // Act
      component.onReviewOnDrawing();

      // Assert
      expect(autocountFacade.patchSearch).not.toHaveBeenCalled();
      expect(component.reviewOnDrawing.emit).toHaveBeenCalled();
    });

    it('should not patch search before emitting reviewOnDrawing when layer and style already match the search', () => {
      // Arrange
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', layerId: 'layer-id', styleId: 'style-id' } as SearchResult])
        );
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.reviewOnDrawing, 'emit');

      // Act
      component.onReviewOnDrawing();

      // Assert
      expect(autocountFacade.patchSearch).not.toHaveBeenCalled();
      expect(component.reviewOnDrawing.emit).toHaveBeenCalled();
    });

    it('should not patch sub-search style or layer when switching to review on drawing', () => {
      // Arrange
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            subSearches: [{ searchId: 'sub-search-id' } as SearchResult],
          } as SearchResult,
        ])
      );
      jest.spyOn(layersFacade, 'activeLayerId').mockImplementation(signal('layer-id'));
      jest.spyOn(stylesFacade, 'activeStyleId').mockImplementation(signal('style-id'));
      createComponent({ primarySearchId: 'search-id', subSearchId: 'sub-search-id' });
      jest.spyOn(component.reviewOnDrawing, 'emit');

      // Act
      component.onReviewOnDrawing();

      // Assert
      expect(autocountFacade.patchSubSearch).not.toHaveBeenCalled();
      expect(component.reviewOnDrawing.emit).toHaveBeenCalled();
    });

    describe('onSegmentedToggleChanged', () => {
      it('should switch to review on drawing when active', () => {
        createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
        jest.spyOn(component, 'onReviewOnDrawing');

        component.onSegmentedToggleChanged(true);

        expect(component.onReviewOnDrawing).toHaveBeenCalled();
      });

      it('should switch to review in grid when not active', () => {
        createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
        jest.spyOn(component, 'onReviewInGrid');

        component.onSegmentedToggleChanged(false);

        expect(component.onReviewInGrid).toHaveBeenCalled();
      });
    });
  });

  describe('loadSchedules', () => {
    it('should call loadSchedules when aiTakeoffDesignations is enabled and schedules are not loaded', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(false));
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('est-123'));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(schedulesApi.loadSchedules).toHaveBeenCalledWith('est-123', [
        ['Estimating:Schedules'],
        ['Estimating:Designations'],
      ]);
    });

    it('should not call loadSchedules when schedules are already loaded', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(schedulesApi.loadSchedules).not.toHaveBeenCalled();
    });

    it('should not call loadSchedules when aiTakeoffDesignations is disabled', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(false));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(false));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(schedulesApi.loadSchedules).not.toHaveBeenCalled();
    });
  });

  describe('linked designation', () => {
    const designationSchedule: AISchedule = {
      id: 'sched-1',
      drawingId: 'drawing-1',
      name: 'Schedule A',
      listCategories: ['Estimating:Designations'],
      designations: [{ id: 'des-1', key: 'PANEL-A', description: 'Main Panel A', scheduleCategory: 'Electrical' }],
    };

    it('should set isLinkedItem to true when search isAutoScheduleDetection and a designation key matches the search name', () => {
      // Arrange
      const search = { searchId: 'search-id', name: 'PANEL-A', isAutoScheduleDetection: true } as SearchResult;
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([search]));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'loadedSchedules').mockImplementation(signal([designationSchedule]));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isLinkedItem()).toBe(true);
    });

    it('should expose the matched designation key and description', () => {
      // Arrange
      const search = { searchId: 'search-id', name: 'PANEL-A', isAutoScheduleDetection: true } as SearchResult;
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([search]));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'loadedSchedules').mockImplementation(signal([designationSchedule]));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.linkedItemKey()).toBe('PANEL-A');
      expect(component.linkedItemDescription()).toBe('Main Panel A');
    });

    it('should set isLinkedItem to false when search is not isAutoScheduleDetection', () => {
      // Arrange
      const search = { searchId: 'search-id', name: 'PANEL-A', isAutoScheduleDetection: false } as SearchResult;
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([search]));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'loadedSchedules').mockImplementation(signal([designationSchedule]));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isLinkedItem()).toBe(false);
    });

    it('should set isLinkedItem to false when no designation key matches the search name', () => {
      // Arrange
      const search = { searchId: 'search-id', name: 'NO-MATCH', isAutoScheduleDetection: true } as SearchResult;
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([search]));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'loadedSchedules').mockImplementation(signal([designationSchedule]));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isLinkedItem()).toBe(false);
    });

    it('should set isLinkedItem to false when schedule is not a Designations list category', () => {
      // Arrange
      const schedulesOnlySchedule: AISchedule = {
        ...designationSchedule,
        listCategories: ['Estimating:Schedules'],
      };
      const search = { searchId: 'search-id', name: 'PANEL-A', isAutoScheduleDetection: true } as SearchResult;
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(signal([search]));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'loadedSchedules').mockImplementation(signal([schedulesOnlySchedule]));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.isLinkedItem()).toBe(false);
    });

    it('should set linkedItemLoading to true when designationLinkAutocount is enabled and schedules are not loaded', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(false));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.linkedItemLoading()).toBe(true);
    });

    it('should set linkedItemLoading to false when schedules are loaded', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(true));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.linkedItemLoading()).toBe(false);
    });

    it('should set linkedItemLoading to false when designationLinkAutocount is disabled', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(false));
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockImplementation(signal(false));

      // Act
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      // Assert
      expect(component.linkedItemLoading()).toBe(false);
    });
  });

  describe('resolvedReviewPanelTemplate', () => {
    it('should return undefined when reviewPanelData is null', () => {
      jest.spyOn(autocountFacade, 'reviewPanelData').mockImplementation(signal(null));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      expect(component.resolvedReviewPanelTemplate()).toBeUndefined();
    });

    it('should return the templateRef from reviewPanelData when set', () => {
      const templateRef = {} as TemplateRef<any>;
      const reviewPanelData: AutocountReviewPanelData = {
        templateRef,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };
      jest.spyOn(autocountFacade, 'reviewPanelData').mockImplementation(signal(reviewPanelData));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      expect(component.resolvedReviewPanelTemplate()).toBe(templateRef);
    });
  });

  describe('onDrawAndContinue with review panel template', () => {
    function setupDrawWithTemplate(reviewPanelData: AutocountReviewPanelData) {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Receptacle' } as SearchResult,
          ])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
      ]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(autocountFacade, 'reviewPanelData').mockImplementation(signal(reviewPanelData));
      return createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
    }

    it('should call onDrawAndContinue on reviewPanelData and not draw when resolvedReviewPanelTemplate is set', () => {
      const reviewPanelData: AutocountReviewPanelData = {
        templateRef: {} as TemplateRef<any>,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };
      setupDrawWithTemplate(reviewPanelData);

      component.onDrawAndContinue();

      expect(reviewPanelData.onDrawAndContinue).toHaveBeenCalledWith(
        expect.objectContaining({ searchId: 'search-id' })
      );
      expect(autocountFacade.drawAndSaveSearchResults).not.toHaveBeenCalled();
    });

    it('should not call onDrawAndContinue when there are no selected matches and resolvedReviewPanelTemplate is set', () => {
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: false } as MatchExtended,
      ]);
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id' } as SearchResult])
        );
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      const reviewPanelData: AutocountReviewPanelData = {
        templateRef: {} as TemplateRef<any>,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };
      jest.spyOn(autocountFacade, 'reviewPanelData').mockImplementation(signal(reviewPanelData));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });

      component.onDrawAndContinue();

      expect(reviewPanelData.onDrawAndContinue).not.toHaveBeenCalled();
      expect(autocountFacade.drawAndSaveSearchResults).not.toHaveBeenCalled();
    });
  });

  describe('onDrawAndClose with review panel template', () => {
    function setupDrawCloseWithTemplate(reviewPanelData: AutocountReviewPanelData) {
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([
            { searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id', name: 'Receptacle' } as SearchResult,
          ])
        );
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: true } as MatchExtended,
      ]);
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      jest.spyOn(autocountFacade, 'reviewPanelData').mockImplementation(signal(reviewPanelData));
      return createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
    }

    it('should call onDrawAndClose on reviewPanelData and not emit close or draw when resolvedReviewPanelTemplate is set', () => {
      const reviewPanelData: AutocountReviewPanelData = {
        templateRef: {} as TemplateRef<any>,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };
      setupDrawCloseWithTemplate(reviewPanelData);
      jest.spyOn(component.close, 'emit');

      component.onDrawAndClose();

      expect(reviewPanelData.onDrawAndClose).toHaveBeenCalledWith(expect.objectContaining({ searchId: 'search-id' }));
      expect(autocountFacade.drawAndSaveSearchResults).not.toHaveBeenCalled();
      expect(component.close.emit).not.toHaveBeenCalled();
    });

    it('should not call onDrawAndClose when there are no selected matches and resolvedReviewPanelTemplate is set', () => {
      autocountFacade.uncountedMatches$ = of([
        { className: 'match1', confidence: 0.8, selected: false } as MatchExtended,
      ]);
      jest
        .spyOn(autocountFacade, 'activeDrawingSearches')
        .mockImplementation(
          signal([{ searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id' } as SearchResult])
        );
      jest.spyOn(stylesFacade, 'jobStyles').mockImplementation(signal([{ id: 'style-id' } as Style]));
      const reviewPanelData: AutocountReviewPanelData = {
        templateRef: {} as TemplateRef<any>,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };
      jest.spyOn(autocountFacade, 'reviewPanelData').mockImplementation(signal(reviewPanelData));
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component.close, 'emit');

      component.onDrawAndClose();

      expect(reviewPanelData.onDrawAndClose).not.toHaveBeenCalled();
      expect(autocountFacade.drawAndSaveSearchResults).not.toHaveBeenCalled();
    });
  });

  describe('template / HTML', () => {
    it('should render the close button when showCloseButton is true', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      fixture.componentRef.setInput('showCloseButton', true);
      fixture.detectChanges();

      const closeBtn = fixture.nativeElement.querySelector('#closeAutoCountSidePanelBtn');
      expect(closeBtn).not.toBeNull();
    });

    it('should not render the close button when showCloseButton is false', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      fixture.componentRef.setInput('showCloseButton', false);
      fixture.detectChanges();

      const closeBtn = fixture.nativeElement.querySelector('#closeAutoCountSidePanelBtn');
      expect(closeBtn).toBeNull();
    });

    it('should render the back button when showBackButton is true', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      fixture.componentRef.setInput('showBackButton', true);
      fixture.detectChanges();

      const backBtn = fixture.nativeElement.querySelector('.back-btn');
      expect(backBtn).not.toBeNull();
    });

    it('should not render the back button when showBackButton is false', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      fixture.componentRef.setInput('showBackButton', false);
      fixture.detectChanges();

      const backBtn = fixture.nativeElement.querySelector('.back-btn');
      expect(backBtn).toBeNull();
    });

    it('should render the missed symbols toggle when showMissedSymbolsToggle is true', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      fixture.componentRef.setInput('showMissedSymbolsToggle', true);
      fixture.detectChanges();

      const toggle = fixture.nativeElement.querySelector('#addMissedSymbolsToggle');
      expect(toggle).not.toBeNull();
    });

    it('should not render the missed symbols toggle when showMissedSymbolsToggle is false', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      fixture.componentRef.setInput('showMissedSymbolsToggle', false);
      fixture.detectChanges();

      const toggle = fixture.nativeElement.querySelector('#addMissedSymbolsToggle');
      expect(toggle).toBeNull();
    });

    it('should call onDrawAndContinue when the Draw and Continue button is clicked', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'onDrawAndContinue');
      fixture.detectChanges();

      const btn = fixture.nativeElement.querySelector('#autoCountSearchResultDrawAndContinueButton');
      btn.click();

      expect(component.onDrawAndContinue).toHaveBeenCalled();
    });

    it('should call onDrawAndClose when the Draw and Close button is clicked', () => {
      createComponent({ primarySearchId: 'search-id', subSearchId: undefined });
      jest.spyOn(component, 'onDrawAndClose');
      fixture.detectChanges();

      const btn = fixture.nativeElement.querySelector('#autoCountSearchDrawAndCloseResultsButton');
      btn.click();

      expect(component.onDrawAndClose).toHaveBeenCalled();
    });
  });
});
