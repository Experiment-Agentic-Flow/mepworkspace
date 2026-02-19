import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountAICategory, Match, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  DxAccordionTestDoubleComponent,
  DxPopoverTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';
import { AutoCountEditableNameComponent } from '../autocount-editable-name/autocount-editable-name.component';
import { AutoCountSidePanelComponent } from './autocount-side-panel.component';

describe('AutocountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  let drawingsApi: DrawingsApi;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;

  let searchResult: SearchResult;

  beforeEach(async () => {
    searchResult = {
      searchId: '_searchId_',
      userId: '_userId_',
      url: '_url_',
      name: '_name_',
      workspaceName: '_workspaceName_',
      isAbandoned: false,
      isDone: true,
      isRepeatable: true,
      startDate: '08.11.2021',
      confidence: 0.8,
      delta: 1,
      height: 1,
      width: 1,
      matches: [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
      ],
      rotations: [],
      styleId: '_styleId_',
      subSearches: [],
      totalCounted: 0,
      isAutomated: false,
    };

    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches = signal([]);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockImplementation(() => signal(true)),
    });

    drawingsApi = MockService(DrawingsApi);
    drawingsApi.selectedDrawing = signal(undefined);
    drawingsApi.allActiveDrawings$ = of([]);

    autocountImageService = MockService(AutocountImageService);
    jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['__test__']));
    jest.spyOn(autocountImageService, 'generatePatternDataUrl');

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiSymbolSuggestion: signal(false),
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
      ],
      declarations: [
        AutoCountSidePanelComponent,
        MockComponent(AutoCountEditableNameComponent),
        SliderPanelTestDoubleComponent,
        DxAccordionTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        DxPopoverTestDoubleComponent,
        DxTooltipTestDoubleComponent,
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: AutocountImageService, useValue: autocountImageService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoCountSidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('constructor', () => {
    it('should initialize automatedSearchResults and customSearchResults lists', () => {
      const automatedSearchResultA: SearchResult = {
        searchId: '_automated_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: 'A',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '08.11.2021',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        rotations: [],
        matches: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        isAutomated: true,
      };
      const automatedSearchResultB = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_B',
        name: 'B',
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      };
      const automatedSearchResultNoName = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_C',
        name: undefined,
        autoDetectionCategory: AutocountAICategory.SwitchesAndSensors,
      };

      const automatedSearch_Communications_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_E',
        name: 'E',
        autoDetectionCategory: AutocountAICategory.Communications,
      };
      const automatedSearch_FireAlarm_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_F',
        name: 'F',
        autoDetectionCategory: AutocountAICategory.FireAlarm,
      };
      const automatedSearch_LightingFixtures_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_G',
        name: 'G',
        autoDetectionCategory: AutocountAICategory.LightingFixtures,
      };
      const automatedSearch_MotorizedAndHVACEquipment_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_H',
        name: 'H',
        autoDetectionCategory: AutocountAICategory.MotorizedAndHVACEquipment,
      };
      const automatedSearch_MotorsAndControls_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_I',
        name: 'I',
        autoDetectionCategory: AutocountAICategory.MotorsAndControls,
      };
      const automatedSearch_PowerDistributionEquipment_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_J',
        name: 'J',
        autoDetectionCategory: AutocountAICategory.PowerDistributionEquipment,
      };

      autocountFacade.activeDrawingSearches = signal([
        searchResult,
        automatedSearchResultB,
        automatedSearchResultNoName,
        automatedSearchResultA,
        automatedSearch_Communications_Category,
        automatedSearch_FireAlarm_Category,
        automatedSearch_LightingFixtures_Category,
        automatedSearch_MotorizedAndHVACEquipment_Category,
        automatedSearch_MotorsAndControls_Category,
        automatedSearch_PowerDistributionEquipment_Category,
      ]);
      createComponent();

      expect(component.automatedSearchResults()).toEqual([
        {
          category: AutocountAICategory.OutletsAndReceptacles,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.OutletsAndReceptacles`,
          searches: [automatedSearchResultB],
        },
        {
          category: AutocountAICategory.SwitchesAndSensors,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.SwitchesAndSensors`,
          searches: [automatedSearchResultNoName],
        },
        {
          category: AutocountAICategory.LightingFixtures,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.LightingFixtures`,
          searches: [automatedSearch_LightingFixtures_Category],
        },
        {
          category: AutocountAICategory.FireAlarm,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.FireAlarm`,
          searches: [automatedSearch_FireAlarm_Category],
        },
        {
          category: AutocountAICategory.Communications,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.Communications`,
          searches: [automatedSearch_Communications_Category],
        },
        {
          category: AutocountAICategory.MotorsAndControls,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.MotorsAndControls`,
          searches: [automatedSearch_MotorsAndControls_Category],
        },
        {
          category: AutocountAICategory.MotorizedAndHVACEquipment,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.MotorizedAndHVACEquipment`,
          searches: [automatedSearch_MotorizedAndHVACEquipment_Category],
        },
        {
          category: AutocountAICategory.PowerDistributionEquipment,
          categoryLabel: `${featureScopeName}.aiSymbolRequest.PowerDistributionEquipment`,
          searches: [automatedSearch_PowerDistributionEquipment_Category],
        },
        {
          category: AutocountAICategory.OldAutomatedSearch,
          categoryLabel: `${featureScopeName}.panel.AISymbolRecognition`,
          searches: [automatedSearchResultA],
        },
      ]);
      expect(component.customSearchResults()).toEqual([
        {
          category: AutocountAICategory.Undefined,
          categoryLabel: `${featureScopeName}.panel.customAutoCounts`,
          searches: [searchResult],
        },
      ]);
    });

    it('should not initialize lists when active drawing searches is Empty', async () => {
      autocountFacade.activeDrawingSearches = signal([]);
      createComponent();

      const generatePatternDataUrlSpy = jest.spyOn(autocountImageService, 'generatePatternDataUrl');

      await fixture.whenStable();

      expect(generatePatternDataUrlSpy).not.toHaveBeenCalled();
      expect(component.automatedSearchResults()).toEqual([]);
      expect(component.customSearchResults()).toEqual([]);
    });

    it('should not initialize lists when active drawing searches is undefined', async () => {
      autocountFacade.activeDrawingSearches = signal(undefined);
      createComponent();

      const generatePatternDataUrlSpy = jest.spyOn(autocountImageService, 'generatePatternDataUrl');

      await fixture.whenStable();

      expect(generatePatternDataUrlSpy).not.toHaveBeenCalled();
      expect(component.automatedSearchResults()).toEqual([]);
      expect(component.customSearchResults()).toEqual([]);
    });
  });

  describe('init', () => {
    it('should render the suggest symbol UI when enableAISymbolSuggestion is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolSuggestion').mockImplementation(signal(true));
      createComponent();

      const suggestSymbol = fixture.nativeElement.querySelector('.suggest-symbol-container');
      expect(component.enableAISymbolSuggestion).toBe(true);
    });

    it('should NOT render the suggest symbol UI when enableAISymbolSuggestion is false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolSuggestion').mockImplementation(signal(false));
      createComponent();

      expect(component.enableAISymbolSuggestion).toBe(false);
    });
    it('should not generate image paths if are no loaded active searches', fakeAsync(() => {
      autocountFacade.activeDrawingSearches = signal(null);

      createComponent();

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    }));

    it("should not generate image paths if doesn't exist active searches", fakeAsync(() => {
      autocountFacade.activeDrawingSearches = signal([]);

      createComponent();

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    }));

    it('should filter searches by the "isDone" and "isRepeatable" properties', () => {
      const searches: SearchResult[] = [
        { searchId: 'searchId1', isDone: true, isRepeatable: true } as SearchResult,
        { searchId: 'searchId2', isDone: false, isRepeatable: false } as SearchResult,
      ];

      autocountFacade.activeDrawingSearches = signal(searches);
      drawingsApi.selectedDrawing$ = of({} as Drawing);
      drawingsApi.allActiveDrawings$ = of([]);

      createComponent();

      const doneAndRepeatableSearches = searches.filter((search) => search.isDone && search.isRepeatable);

      expect(component.doneAndRepeatableSearches()).toEqual(doneAndRepeatableSearches);
    });

    it('should filter drawings and exclude actual drawing', () => {
      const actualDrawing: Drawing = { id: 'drawingId1', isDigitalDrawing: true } as Drawing;
      const drawings: Drawing[] = [
        actualDrawing,
        { id: 'drawingId2', isDigitalDrawing: false } as Drawing,
        { id: 'drawingId3', isDigitalDrawing: true } as Drawing,
      ];

      drawingsApi.selectedDrawing = signal(actualDrawing);
      drawingsApi.allActiveDrawings$ = of(drawings);

      createComponent();

      expect(component.targetDrawings()).toEqual(
        drawings.filter((d) => d.isDigitalDrawing && d.id !== actualDrawing.id)
      );
    });

    describe('generatePatternDataUrl', () => {
      it(`should not generate image url for undefined search result`, fakeAsync(() => {
        autocountFacade.activeDrawingSearches = signal(undefined);

        createComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).not.toHaveBeenCalled();
      }));

      it(`should call autocountImageService for pattern data URL generation with active drawing rotation`, fakeAsync(() => {
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-Url', rotation: 90 } as Drawing);
        const searchResult = {
          searchId: 'searchId:1',
          url: 'test-Url',
          width: 10,
          height: 11,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
        } as SearchResult;
        autocountFacade.activeDrawingSearches = signal([searchResult]);

        createComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).toHaveBeenCalledWith(searchResult, 90);
      }));

      it(`should call autocountImageService for pattern data URL generation with sub search`, fakeAsync(() => {
        drawingsApi.selectedDrawing = signal({ pngPath: 'test-Url', rotation: 90 } as Drawing);
        const searchResult = {
          searchId: 'searchId:1',
          url: 'test-Url',
          width: 10,
          height: 11,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
          subSearches: [{ searchId: 'subSearchId:1' } as SearchResult],
        } as SearchResult;
        autocountFacade.activeDrawingSearches = signal([searchResult]);

        createComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).toHaveBeenCalledTimes(2);
        expect(autocountImageService.generatePatternDataUrl).toHaveBeenCalledWith(searchResult, 90);
        expect(autocountImageService.generatePatternDataUrl).toHaveBeenLastCalledWith(searchResult.subSearches[0], 90);
      }));

      it(`should not call autocountImageService for pattern data URL generation when searches are for other drawing`, fakeAsync(() => {
        drawingsApi.selectedDrawing$ = of({ pngPath: 'test-path', rotation: 90 } as Drawing);
        const searchResult = {
          searchId: 'searchId:1',
          url: 'test-Url',
          width: 10,
          height: 11,
          matches: [
            { centerX: 1, centerY: 2, confidence: 1 },
            { centerX: 3, centerY: 4, confidence: 2 },
            { centerX: 5, centerY: 6, confidence: 1 },
          ],
        } as SearchResult;
        autocountFacade.activeDrawingSearches = signal([searchResult]);

        createComponent();
        flush();

        expect(autocountImageService.generatePatternDataUrl).not.toHaveBeenCalled();
      }));
    });
  });

  describe('onPanelClosed', () => {
    it('should emit autoCountPanelCancelled', fakeAsync(() => {
      createComponent();
      const autoCountPanelCancelledSpy = jest.spyOn(component.autoCountPanelCancelled, 'emit');

      component.onPanelClosed();

      fixture.detectChanges();
      expect(autoCountPanelCancelledSpy).toHaveBeenCalled();
    }));
  });

  describe('onNewSearchClicked', () => {
    it('should emit newSearchClicked', fakeAsync(() => {
      createComponent();
      const newSearchClickedSpy = jest.spyOn(component.newSearchClicked, 'emit');

      component.onNewSearchClicked();

      fixture.detectChanges();
      expect(newSearchClickedSpy).toHaveBeenCalled();
    }));
  });

  describe('onShowSearchResult', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should do nothing if the sub-search is not done', () => {
      searchResult.isDone = false;

      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);

      expect(showAutoCountSearchResultSpy).not.toHaveBeenCalled();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSearchResult(searchResult);
      fixture.detectChanges();

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({ searchId: searchResult.searchId });
    }));
  });

  describe('deleteSearchResult()', () => {
    it('should call autocountFacade.deletePatternSearch', () => {
      createComponent();
      component.deleteSearchResult('searchId');
      expect(autocountFacade.deletePatternSearch).toHaveBeenCalledWith('searchId');
    });
  });

  describe('deleteSubSearchResult()', () => {
    it('should call autocountFacade.deletePatternSubSearch', () => {
      createComponent();
      component.deleteSubSearchResult('searchId', 'subSearchId');
      expect(autocountFacade.deletePatternSubSearch).toHaveBeenCalledWith('searchId', 'subSearchId');
    });
  });

  describe('onRepeatSearchClicked', () => {
    it('should emit repeatSearchClicked', fakeAsync(() => {
      createComponent();
      const repeatSearchClickedSpy = jest.spyOn(component.repeatSearchClicked, 'emit');

      component.onRepeatSearchClicked();

      fixture.detectChanges();
      expect(repeatSearchClickedSpy).toHaveBeenCalled();
    }));
  });

  describe('onShowSubSearchResult()', () => {
    let subSearchResult: SearchResult;
    let matches: Match[];

    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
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
          counted: true,
        },
      ];
      subSearchResult = {
        searchId: '_subSearchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_subSearch_name_',
        isDone: true,
        matches: matches,
      } as SearchResult;

      createComponent();
    });

    it('should do nothing if the subsearch is not done', () => {
      subSearchResult.isDone = false;

      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(showAutoCountSearchResultSpy).not.toHaveBeenCalled();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should emit onShowSearchResult', fakeAsync(() => {
      const showAutoCountSearchResultSpy = jest.spyOn(component.showAutoCountSearchResult, 'emit');

      component.onShowSubSearchResult('searchId', subSearchResult);

      expect(showAutoCountSearchResultSpy).toHaveBeenCalledWith({
        searchId: 'searchId',
        subSearchId: subSearchResult.searchId,
      });
    }));
  });

  describe('onSuggestSymbolClicked', () => {
    it('should call autocountFacade.drawAISymbolRequest', () => {
      createComponent();
      component.onSuggestSymbolClicked();
      expect(autocountFacade.drawAISymbolRequest).toHaveBeenCalled();
    });
  });

  describe('onToggleEditingSearchName', () => {
    [
      { isEditing: true, searchId: 'currently-editing-search-id', edited: 'editing' },
      { isEditing: false, searchId: undefined, edited: 'not editing' },
    ].forEach(({ isEditing, searchId, edited }) => {
      it(`should set the currently editing search id with ${searchId} when the user is ${edited} the search name`, () => {
        createComponent();
        component.onToggleEditingSearchName(isEditing, searchId);
        expect(component.currentlyEditingSearchId()).toBe(searchId);
      });
    });
  });

  describe('translateCategory', () => {
    beforeEach(() => {
      createComponent();
    });

    describe('AutocountAICategory translations', () => {
      it('should translate OutletsAndReceptacles category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.OutletsAndReceptacles);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.OutletsAndReceptacles`);
      });

      it('should translate SwitchesAndSensors category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.SwitchesAndSensors,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.SwitchesAndSensors);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.SwitchesAndSensors`);
      });

      it('should translate OldAutomatedSearch category', () => {
        const result = component['translateCategory'](AutocountAICategory.OldAutomatedSearch);
        expect(result).toBe(`${featureScopeName}.panel.AISymbolRecognition`);
      });

      it('should translate Communications category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.Communications,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.Communications);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.Communications`);
      });

      it('should translate FireAlarm category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.FireAlarm,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.FireAlarm);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.FireAlarm`);
      });

      it('should translate LightingFixtures category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.LightingFixtures,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.LightingFixtures);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.LightingFixtures`);
      });

      it('should translate MotorizedAndHVACEquipment category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.MotorizedAndHVACEquipment,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.MotorizedAndHVACEquipment);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.MotorizedAndHVACEquipment`);
      });

      it('should translate MotorsAndControls category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.MotorsAndControls,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.MotorsAndControls);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.MotorsAndControls`);
      });

      it('should translate PowerDistributionEquipment category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.PowerDistributionEquipment,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.PowerDistributionEquipment);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.aiSymbolRequest.PowerDistributionEquipment`);
      });

      it('should return empty string for Undefined category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: AutocountAICategory.Undefined,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(AutocountAICategory.Undefined);
        expect(results[0].categoryLabel).toBe('');
      });
    });

    describe('ScheduleCategory translations', () => {
      it('should translate a valid schedule category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: ScheduleCategory.ControlsAndSensors,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(ScheduleCategory.ControlsAndSensors);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.scheduleCategories.ControlsAndSensors`);
      });

      it('should return uncategorized translation when category is empty string', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          autoDetectionCategory: ScheduleCategory.Uncategorized,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.automatedSearchResults();

        // Autocount category should come first
        expect(results[0].category).toBe(ScheduleCategory.Uncategorized);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.scheduleCategories.Uncategorized`);
      });
    });
  });

  describe('automatedSearchResults with Schedule Categories', () => {
    it('should sort schedule categories according to given order after autocount categories and handle mixed autocount and schedule categories correctly', () => {
      const automatedSearch_Autocount = {
        searchId: '_automated_searchId_A',
        userId: '_userId_',
        url: '_url_',
        name: 'Autocount Search',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const automatedSearch_Autocount_LightingFixtures = {
        searchId: '_automated_searchId_B',
        userId: '_userId_',
        url: '_url_',
        name: 'Autocount Search',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.LightingFixtures,
      } as SearchResult;

      const automatedSearch_Schedule_LightingFixtures = {
        searchId: '_automated_searchId_C',
        userId: '_userId_',
        url: '_url_',
        name: 'Schedule Lighting Fixtures',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.ScheduleLightingFixtures,
      } as SearchResult;

      const automatedSearch_Schedule_Security = {
        searchId: '_automated_searchId_D',
        userId: '_userId_',
        url: '_url_',
        name: 'Schedule Security',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.Security,
      } as SearchResult;

      const automatedSearch_Schedule_Dampers = {
        searchId: '_automated_searchId_E',
        userId: '_userId_',
        url: '_url_',
        name: 'Schedule Dampers',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.Dampers,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([
        automatedSearch_Autocount,
        automatedSearch_Schedule_Dampers,
        automatedSearch_Autocount_LightingFixtures,
        automatedSearch_Schedule_LightingFixtures,
        automatedSearch_Schedule_Security,
      ]);

      createComponent();

      const results = component.automatedSearchResults();

      // Schedule categories should be sorted according to defined order
      expect(results[0].category).toBe(AutocountAICategory.OutletsAndReceptacles);
      expect(results[0].categoryLabel).toEqual('autoCount.aiSymbolRequest.OutletsAndReceptacles');

      expect(results[1].category).toBe(ScheduleCategory.ScheduleLightingFixtures);
      expect(results[1].categoryLabel).toEqual('autoCount.scheduleCategories.ScheduleLightingFixtures');

      expect(results[2].category).toBe(AutocountAICategory.LightingFixtures);
      expect(results[2].categoryLabel).toEqual('autoCount.aiSymbolRequest.LightingFixtures');

      expect(results[3].category).toBe(ScheduleCategory.Security);
      expect(results[3].categoryLabel).toEqual('autoCount.scheduleCategories.Security');

      expect(results[4].category).toBe(ScheduleCategory.Dampers);
      expect(results[4].categoryLabel).toEqual('autoCount.scheduleCategories.Dampers');
    });

    it('should sort only autocount in specified order', () => {
      const automatedSearch_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.SwitchesAndSensors,
      } as SearchResult;

      const automatedSearch_Uncategorized = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'Dampers',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.Dampers,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch_Uncategorized, automatedSearch_Autocount]);

      createComponent();

      const results = component.automatedSearchResults();

      // Autocount category should come first
      expect(results[0].category).toBe(AutocountAICategory.SwitchesAndSensors);
      expect(results[0].categoryLabel).toEqual('autoCount.aiSymbolRequest.SwitchesAndSensors');
    });

    it('should combine autocount and schedule switches and outlets into one category', () => {
      const switches_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.SwitchesAndSensors,
      } as SearchResult;

      const switches_Schedule = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensorsSchedule',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.SwitchesAndSensors,
      } as SearchResult;

      const outlets_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const outlets_Schedule = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensorsSchedule',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.OutletsAndReceptacles,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([
        switches_Autocount,
        switches_Schedule,
        outlets_Autocount,
        outlets_Schedule,
      ]);

      createComponent();

      const results = component.automatedSearchResults();

      expect(results.length).toBe(2);

      expect(results[0].category).toBe(AutocountAICategory.OutletsAndReceptacles);
      expect(results[0].searches).toEqual([outlets_Autocount, outlets_Schedule]);

      expect(results[1].category).toBe(AutocountAICategory.SwitchesAndSensors);
      expect(results[1].searches).toEqual([switches_Autocount, switches_Schedule]);
    });

    it('should default unknown categories to last in the list', () => {
      const unknownCategory = {
        searchId: '_automated_searchId_A',
        userId: '_userId_',
        url: '_url_',
        name: 'Autocount Search',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: 'SomeUnknownCategory' as AutocountAICategory,
      } as SearchResult;

      const switches_Schedule = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensorsSchedule',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: ScheduleCategory.SwitchesAndSensors,
      } as SearchResult;

      const outlets_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([switches_Schedule, unknownCategory, outlets_Autocount]);

      createComponent();

      const results = component.automatedSearchResults();

      expect(results.length).toBe(3);

      expect(results[2].category).toBe('SomeUnknownCategory' as AutocountAICategory);
    });

    it('should sort searches alphabetically by name within each category', () => {
      const search_Zebra = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'Zebra Search',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_Alpha = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'Alpha Search',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_Beta = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'Beta Search',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_Null = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: null,
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_undefined = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: undefined,
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_empty = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: '',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([
        search_Zebra,
        search_undefined,
        search_Alpha,
        search_Null,
        search_empty,
        search_Beta,
      ]);

      createComponent();

      const results = component.automatedSearchResults();

      expect(results.length).toBe(1);
      expect(results[0].category).toBe(AutocountAICategory.OutletsAndReceptacles);
      expect(results[0].searches).toEqual([
        // null/undefined names should sort first
        search_undefined,
        search_Null,
        search_empty,
        search_Alpha,
        search_Beta,
        search_Zebra,
      ]);
    });

    it('should sort searches alphabetically case-insensitively within each category', () => {
      const search_lowercase = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'zebra',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.FireAlarm,
      } as SearchResult;

      const search_uppercase = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'ALPHA',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.FireAlarm,
      } as SearchResult;

      const search_mixed = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'Beta',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([search_lowercase, search_uppercase, search_mixed]);

      createComponent();

      const results = component.automatedSearchResults();

      expect(results.length).toBe(1);
      expect(results[0].searches).toEqual([
        search_uppercase, // ALPHA
        search_mixed, // Beta
        search_lowercase, // zebra
      ]);
    });

    it('should sort searches alphabetically within each category independently', () => {
      const outlets_Zebra = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'Zebra',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const outlets_Alpha = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'Alpha',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.OutletsAndReceptacles,
      } as SearchResult;

      const fireAlarm_Yellow = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'Yellow',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.FireAlarm,
      } as SearchResult;

      const fireAlarm_Green = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: 'Green',
        isAutomated: true,
        isDone: true,
        autoDetectionCategory: AutocountAICategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([outlets_Zebra, fireAlarm_Yellow, outlets_Alpha, fireAlarm_Green]);

      createComponent();

      const results = component.automatedSearchResults();

      expect(results.length).toBe(2);

      // OutletsAndReceptacles should be first (based on category order)
      expect(results[0].category).toBe(AutocountAICategory.OutletsAndReceptacles);
      expect(results[0].searches).toEqual([outlets_Alpha, outlets_Zebra]);

      // FireAlarm should be second
      expect(results[1].category).toBe(AutocountAICategory.FireAlarm);
      expect(results[1].searches).toEqual([fireAlarm_Green, fireAlarm_Yellow]);
    });
  });
});
