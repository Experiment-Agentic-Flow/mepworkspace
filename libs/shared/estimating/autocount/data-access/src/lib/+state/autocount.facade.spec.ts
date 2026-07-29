import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AISymbolsPatch,
  AutocountReviewPanelData,
  Count,
  CreateAISymbolsRequest,
  Match,
  MatchExtended,
  MatchSelection,
  PatternSearchArea,
  PatternSymbolCategory,
  PendingMissedSymbolsData,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  ResultsToDraw,
  SearchPatch,
  SearchTemplate,
  SecondarySearchArea,
  SubSearchPatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import * as AutocountActions from './autocount.actions';
import { AutocountFacade } from './autocount.facade';
import { AutocountPartialState, initialState } from './autocount.reducer';

describe('AutocountFacade', () => {
  let autocountFacade: AutocountFacade;
  let actions$: Observable<Action>;
  let store: MockStore<AutocountPartialState>;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let userSettingsApi: UserSettingsApi;

  beforeEach(() => {
    jest.resetAllMocks();
    drawingsApi = MockService(DrawingsApi, { selectedDrawing: signal(undefined) });
    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiAutoCountToggle: signal(false),
      aiAutoCount: signal(false),
      aiSymbolLibrary: signal(false),
    });
    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: jest.fn().mockReturnValue(signal(false)),
    });

    TestBed.configureTestingModule({
      providers: [
        AutocountFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: UserSettingsApi, useValue: userSettingsApi },
      ],
    });

    store = TestBed.inject(Store) as MockStore<AutocountPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation();
    jest.spyOn(store, 'select').mockReturnValue(of({}));
  });

  describe('toggleListingResults', () => {
    it('should dispatch toggleListingResults', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.toggleListingResults();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.toggleListingResults());
    });
  });

  describe('resetContext', () => {
    it('should dispatch resetContext', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.resetContext();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.resetContext());
    });
  });

  describe('reviewDraft', () => {
    it('should expose the draft style and layer ids from the store', () => {
      jest
        .spyOn(store as any, 'selectSignal')
        .mockReturnValue(signal({ styleId: 'style-id', layerId: 'layer-id' }) as any);

      autocountFacade = TestBed.inject(AutocountFacade);

      expect(autocountFacade.reviewDraft()).toEqual({ styleId: 'style-id', layerId: 'layer-id' });
    });
  });

  describe('closeContext', () => {
    it('should dispatch closeContext', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.closeContext();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.closeContext());
    });
  });

  describe('saveStyleAndLayerId', () => {
    it('should dispatch saveStyleAndLayerId', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.saveStyleAndLayerId('search-id', 'style-id', 'layer-id');

      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.saveStyleAndLayerId({ searchId: 'search-id', styleId: 'style-id', layerId: 'layer-id' })
      );
    });
  });

  describe('drawPrimarySearch', () => {
    it('should dispatch drawPrimarySearch', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.drawPrimarySearch();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.drawPrimarySearch());
    });
  });

  describe('definePrimarySearch', () => {
    it('should dispatch definePrimarySearch when autocountAI flag is off', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const area = { patternHeight: 1, patternWidth: 2, patternX: 3, patternY: 4 } as PatternSearchArea;
      autocountFacade.definePrimarySearch(area);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.definePrimarySearch(area));
    });

    it('should dispatch createPatternSearch when autocountAI flag is on', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(true);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-url' } as Drawing);
      autocountFacade = TestBed.inject(AutocountFacade);

      const area = { patternHeight: 1, patternWidth: 2, patternX: 3, patternY: 4 } as PatternSearchArea;
      autocountFacade.definePrimarySearch(area);

      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.createPatternSearch({
          template: {
            x: 3,
            y: 4,
            height: 1,
            width: 2,
            confidence: 0.01,
            rotations: [0],
            url: 'test-png-url',
            name: '',
            points: undefined,
            delta: 0,
          } as SearchTemplate,
          isV2: true,
        })
      );
    });

    it('should call createPatternSearch with isV2 true when autocountAI flag is on', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(true);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-url' } as Drawing);
      autocountFacade = TestBed.inject(AutocountFacade);
      const createPatternSearchSpy = jest
        .spyOn(autocountFacade, 'createPatternSearch')
        .mockImplementation(() => undefined);

      const area = { patternHeight: 1, patternWidth: 2, patternX: 3, patternY: 4 } as PatternSearchArea;

      autocountFacade.definePrimarySearch(area);

      expect(createPatternSearchSpy).toHaveBeenCalledWith(
        {
          x: 3,
          y: 4,
          height: 1,
          width: 2,
          confidence: 0.01,
          rotations: [0],
          url: 'test-png-url',
          name: '',
          points: undefined,
          delta: 0,
        } as SearchTemplate,
        true
      );
    });

    it('should include points in the template when area has points and autocountAI flag is on', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(true);
      drawingsApi.selectedDrawing = signal({ pngPath: 'test-png-url' } as Drawing);
      autocountFacade = TestBed.inject(AutocountFacade);

      const points = [
        { x: 10, y: 20 },
        { x: 30, y: 40 },
      ];
      const area = { patternHeight: 1, patternWidth: 2, patternX: 3, patternY: 4, points } as PatternSearchArea;
      autocountFacade.definePrimarySearch(area);

      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.createPatternSearch({
          template: {
            x: 3,
            y: 4,
            height: 1,
            width: 2,
            confidence: 0.01,
            rotations: [0],
            url: 'test-png-url',
            name: '',
            points,
            delta: 0,
          } as SearchTemplate,
          isV2: true,
        })
      );
    });
  });

  describe('AI feature settings', () => {
    it('should grant AI Auto Count and AI Symbol Library only when the beta toggle is enabled for assigned users', () => {
      const betaToggle = signal(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCountToggle').mockReturnValue(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolLibrary').mockReturnValue(false);
      jest.spyOn(userSettingsApi, 'linkedSetting').mockReturnValue(betaToggle);

      autocountFacade = TestBed.inject(AutocountFacade);

      expect(autocountFacade.autocountAiEnabled()).toBe(true);
      expect(autocountFacade.symbolLibraryEnabled()).toBe(true);
      expect(sharedGraphicalTakeoffFeatures.aiAutoCount).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFeatures.aiSymbolLibrary).not.toHaveBeenCalled();
    });

    it('should deny AI Auto Count and AI Symbol Library when the beta toggle is disabled for assigned users', () => {
      const betaToggle = signal(false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCountToggle').mockReturnValue(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolLibrary').mockReturnValue(true);
      jest.spyOn(userSettingsApi, 'linkedSetting').mockReturnValue(betaToggle);

      autocountFacade = TestBed.inject(AutocountFacade);

      expect(autocountFacade.autocountAiEnabled()).toBe(false);
      expect(autocountFacade.symbolLibraryEnabled()).toBe(false);
      expect(sharedGraphicalTakeoffFeatures.aiAutoCount).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFeatures.aiSymbolLibrary).not.toHaveBeenCalled();
    });

    it('should use the AI Auto Count flag when the user is not assigned to the beta toggle', () => {
      const betaToggle = signal(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCountToggle').mockReturnValue(false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolLibrary').mockReturnValue(false);
      jest.spyOn(userSettingsApi, 'linkedSetting').mockReturnValue(betaToggle);

      autocountFacade = TestBed.inject(AutocountFacade);

      expect(autocountFacade.autocountAiEnabled()).toBe(true);
      expect(autocountFacade.symbolLibraryEnabled()).toBe(false);
    });

    it('should use the AI Symbol Library flag when the user is not assigned to the beta toggle', () => {
      const betaToggle = signal(true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCountToggle').mockReturnValue(false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiAutoCount').mockReturnValue(false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolLibrary').mockReturnValue(true);
      jest.spyOn(userSettingsApi, 'linkedSetting').mockReturnValue(betaToggle);

      autocountFacade = TestBed.inject(AutocountFacade);

      expect(autocountFacade.autocountAiEnabled()).toBe(false);
      expect(autocountFacade.symbolLibraryEnabled()).toBe(true);
    });
  });

  describe('drawSecondarySearch', () => {
    it('should dispatch drawSecondarySearch', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const area = { searchId: 'test-search-id' } as SecondarySearchArea;
      autocountFacade.drawSecondarySearch(area);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.drawSecondarySearch(area));
    });
  });

  describe('defineSecondarySearch', () => {
    it('should dispatch defineSecondarySearch', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const area = {
        patternHeight: 1,
        patternWidth: 2,
        patternX: 3,
        patternY: 4,
        secondarySearchArea: { searchId: 'test-search-id' },
      } as PatternSearchArea;
      autocountFacade.defineSecondarySearch(area);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.defineSecondarySearch(area));
    });
  });

  describe('defineRepeatSearch', () => {
    it('should dispatch defineRepeatSearch', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.defineRepeatSearch();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.defineRepeatSearch());
    });
  });

  describe('editSearch', () => {
    it('should dispatch editSearch', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.editSearch();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.editSearch());
    });
  });

  describe('loadSearchResults', () => {
    it('should dispatch load action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.loadSearchResults('test-url');
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.loadSearches('test-url'));
    });
  });

  describe('createPatternSearch', () => {
    it('should dispatch create action with isV2 true', () => {
      const template = {
        name: 'template',
      } as SearchTemplate;
      const isV2 = true;
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.createPatternSearch(template, isV2);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.createPatternSearch({ template, isV2 }));
    });

    it('should dispatch create action with isV2 false', () => {
      const template = {
        name: 'template',
      } as SearchTemplate;
      const isV2 = false;
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.createPatternSearch(template, isV2);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.createPatternSearch({ template, isV2 }));
    });
  });

  describe('deletePatternSearch', () => {
    it('should dispatch delete search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deletePatternSearch('searchId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deletePatternSearch('searchId'));
    });
  });

  describe('deletePatternSubSearch', () => {
    it('should dispatch delete sub search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deletePatternSubSearch('searchId', 'subSearchId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deletePatternSubSearch('searchId', 'subSearchId'));
    });
  });

  describe('setSelectedSearchId', () => {
    it('should dispatch set selected search id action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.setSelectedSearchId('searchId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.setSelectedSearchId('searchId'));
    });
  });

  describe('setTranslationLoaded', () => {
    it('should dispatch setTranslationLoaded action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.setTranslationLoaded(true);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.setTranslationLoaded(true));
    });
  });

  describe('updateSelectedMatches', () => {
    it('should dispatch updateSelectedMatches action', () => {
      const selectedMatches: MatchSelection[] = [{ searchId: 'search-Id1', className: 'match2', selected: true }];

      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.updateSelectedMatches(selectedMatches);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.updateSelectedMatches({ selectedMatches }));
    });
  });

  describe('deletePatternSearchMatches', () => {
    it('should dispatch delete matches action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deletePatternSearchMatches('searchId', ['match23']);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deletePatternSearchMatches('searchId', ['match23']));
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should dispatch deleteSelectedMatches', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.deleteSelectedMatches();

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deleteSelectedMatches());
    });
  });

  describe('updateCounts', () => {
    it('should dispatch update Counts action', () => {
      const counts: Count[] = [
        {
          centerX: 100,
          centerY: 100,
          width: 100,
          height: 100,
        },
      ];
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.updateCounts('test-url', counts);

      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.updateCounts({ drawingUrl: 'test-url', counts: counts })
      );
    });
  });

  describe('repeatSearches', () => {
    it('should dispatch repeat searches action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const searchIds = ['searchId1', 'searchId2'];
      const targets: RepeatSearchTarget[] = [
        {
          fileUrl: 'fileUrl1',
          workspaceLabel: 'label1',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
        {
          fileUrl: 'fileUrl2',
          workspaceLabel: 'label2',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
      ];

      autocountFacade.repeatSearches(searchIds, targets);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.repeatSearches(searchIds, targets));
    });
  });

  describe('rerunSearch', () => {
    it('should dispatch rerun searches action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const fileUrl = 'fileUrl1';
      const options: RepeatSearchOptions = {
        rotations: [0, 90],
        minimumConfidence: 20,
        useExistingSubRegion: true,
      };
      const repeatSearchSource: RepeatSearchSource = {
        searchId: 'searchId1',
        name: '_rename_',
      };

      autocountFacade.rerunSearch(repeatSearchSource, fileUrl, options);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.rerunSearch(repeatSearchSource, fileUrl, options));
    });
  });

  describe('patchSearch()', () => {
    it('should dispatch patch search action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const searchId = 'searchId';
      const patch: SearchPatch = {
        layerId: 'layerId',
        styleId: 'styleId',
      };

      autocountFacade.patchSearch(searchId, patch);
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.patchSearch({ searchId, patch }));
    });
  });

  describe('patchSubSearch()', () => {
    it('should dispatch patchSubSearch', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const searchId = 'searchId';
      const subSearchId = 'sub-SearchId';
      const patch: SubSearchPatch = {
        layerId: 'layerId',
        styleId: 'styleId',
      };

      autocountFacade.patchSubSearch(searchId, subSearchId, patch);
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.patchSubSearch({ searchId, subSearchId, patch }));
    });
  });

  describe('drawAndSaveSearchResults', () => {
    it('should dispatch draw result action', () => {
      const resultsToDraw = {
        searchId: 'results-to-draw-id',
        matches: [
          { className: 'match1-name' } as MatchExtended,
          { className: 'match2-name' } as MatchExtended,
        ] as MatchExtended[],
      } as ResultsToDraw;
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.drawAndSaveSearchResults(resultsToDraw);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.drawAndSaveSearchResults({ resultsToDraw }));
    });
  });

  describe('reviewOnDrawing', () => {
    it('should dispatch review on drawing action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.reviewOnDrawing();

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.reviewOnDrawing());
    });
  });

  describe('reviewInGrid', () => {
    it('should dispatch review in grid action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.reviewInGrid();

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.reviewInGrid());
    });
  });

  describe('review', () => {
    it('should dispatch review action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.review();

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.review());
    });
  });

  describe('runAIForSelectedDrawingsV2', () => {
    it('should dispatch run AI for selected drawings v2 action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.runAIForSelectedDrawingsV2(
        'estimateId',
        [
          {
            pngDrawingUrl: 'drawingUrl1',
            pdfDrawingUrl: 'pdfDrawingUrl1',
          },
        ],
        [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
        [{ key: 'scheduleItem1', category: PatternSymbolCategory.LightingFixtures }]
      );
      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.runAIForSelectedDrawingsV2({
          estimateId: 'estimateId',
          drawingsUrls: [
            {
              pngDrawingUrl: 'drawingUrl1',
              pdfDrawingUrl: 'pdfDrawingUrl1',
            },
          ],
          categories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          scheduleItems: [{ key: 'scheduleItem1', category: PatternSymbolCategory.LightingFixtures }],
        })
      );
    });
  });

  describe('loadAiDetectionsForEstimate', () => {
    it('should dispatch load done AI detections for estimate action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.loadAiDetectionsForEstimate('estimateId');

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.loadAiDetectionsForEstimate('estimateId'));
    });
  });

  describe('toggleAddingMissedSymbols', () => {
    it('should dispatch toggle adding missed symbols action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      autocountFacade.toggleAddingMissedSymbols();

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.toggleAddingMissedSymbols());
    });
  });

  describe('pendingMissedSymbolsChanged', () => {
    it('should dispatch pending missed symbols changed action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const missedSymbols = [
        {
          x: 1,
          y: 2,
        },
      ];
      autocountFacade.pendingMissedSymbolsChanged(missedSymbols);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.pendingMissedSymbolsChanged(missedSymbols));
    });
  });

  describe('commitPendingMissedSymbols', () => {
    it('should dispatch commitPendingMissedSymbols action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const pendingMissedSymbolsData = {
        searchId: 'id',
        searchName: 'name',
        missedSymbols: [
          {
            x: 1,
            y: 2,
          },
        ],
        symbolWidth: 3,
        symbolHeight: 4,
      } as PendingMissedSymbolsData;

      autocountFacade.pendingMissedSymbolsData$ = of(pendingMissedSymbolsData);
      autocountFacade.commitPendingMissedSymbols();

      const expectedAction = AutocountActions.commitPendingMissedSymbols(pendingMissedSymbolsData, {
        matchesToAdd: [
          {
            className: expect.stringContaining('missed-symbol_'),
            centerX: 1,
            centerY: 2,
            confidence: 1,
            counted: false,
            hasSubMatch: false,
            width: 3,
            height: 4,
            orientation: 0,
            parentCenterX: 0,
            parentCenterY: 0,
            maxX: 2.5,
            maxY: 4,
            minX: -0.5,
            minY: 0,
            innerX: 0,
            innerY: 0,
            levelName: 'Missed Symbol',
          } as Match,
        ],
      });

      expect(store.dispatch).toHaveBeenCalledWith(expectedAction);
    });

    it('should not dispatch commitPendingMissedSymbols action if missedSymbols is empty', () => {
      autocountFacade = TestBed.inject(AutocountFacade);

      const pendingMissedSymbolsData = {
        searchId: 'id',
        searchName: 'name',
        missedSymbols: [],
        symbolWidth: 3,
        symbolHeight: 4,
      } as PendingMissedSymbolsData;

      autocountFacade.pendingMissedSymbolsData$ = of(pendingMissedSymbolsData);
      autocountFacade.commitPendingMissedSymbols();

      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('createAISymbols', () => {
    it('should dispatch createAISymbols action', () => {
      const createAISymbolsRequest: CreateAISymbolsRequest = {
        category: PatternSymbolCategory.SwitchesAndSensors,
        bBoxes: [
          { centerX: 1, centerY: 2, width: 3, height: 4 },
          { centerX: 5, centerY: 6, width: 7, height: 8 },
        ],
        className: 'symbolClassName',
        drawingUrl: 'symbolDrawingUrl',
      };

      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.createAISymbols(createAISymbolsRequest);

      expect(store.dispatch).toHaveBeenCalledWith(
        AutocountActions.createAISymbols({ createAISymbolsRequest: createAISymbolsRequest })
      );
    });
  });

  describe('loadAISymbols', () => {
    it('should dispatch loadAISymbols action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.loadAISymbols();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.loadAISymbols());
    });
  });

  describe('deleteAISymbols', () => {
    it('should dispatch deleteAISymbols action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const symbolIds = ['symbolId1', 'symbolId2'];
      autocountFacade.deleteAISymbols(symbolIds);
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.deleteAISymbols({ symbolIds }));
    });
  });

  describe('patchAISymbols', () => {
    it('should dispatch patchAISymbols action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const aiSymbolsPatch: AISymbolsPatch = {
        symbolsIds: ['symbolId1', 'symbolId2'],
        category: PatternSymbolCategory.FireAlarm,
      };

      autocountFacade.patchAISymbols(aiSymbolsPatch);

      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.patchAISymbols({ aiSymbolsPatch }));
    });
  });

  describe('loadAISymbolCategories', () => {
    it('should dispatch loadAISymbolCategories action', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      autocountFacade.loadAISymbolCategories();
      expect(store.dispatch).toHaveBeenCalledWith(AutocountActions.loadAISymbolCategories());
    });
  });

  describe('registerReviewPanelTemplate', () => {
    it('should set reviewPanelData to the provided data', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const data: AutocountReviewPanelData = {
        templateRef: null,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };

      autocountFacade.registerReviewPanelTemplate(data);

      expect(autocountFacade.reviewPanelData()).toBe(data);
    });
  });

  describe('clearReviewPanelTemplate', () => {
    it('should set reviewPanelData to null', () => {
      autocountFacade = TestBed.inject(AutocountFacade);
      const data: AutocountReviewPanelData = {
        templateRef: null,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };
      autocountFacade.registerReviewPanelTemplate(data);

      autocountFacade.clearReviewPanelTemplate();

      expect(autocountFacade.reviewPanelData()).toBeNull();
    });
  });
});
