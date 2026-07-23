import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContext,
  AutocountContextType,
  Match,
  PatternSymbolCategory,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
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
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';
import { AutoCountEditableNameComponent } from '../autocount-editable-name/autocount-editable-name.component';
import { AutoCountEnableAiComponent } from '../autocount-enable-ai/autocount-enable-ai.component';
import { AutocountReviewOnDrawingComponent } from '../autocount-review-on-drawing/autocount-review-on-drawing.component';
import { AutoCountSidePanelComponent } from './autocount-side-panel.component';

describe('AutoCountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  let drawingsApi: DrawingsApi;
  let featureFlagsApi: FeatureFlagsApi;
  let sessionStorageService: SessionStorageService;

  let searchResult: SearchResult;

  beforeEach(async () => {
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
    };

    autocountFacade = MockService(AutocountFacade, {
      autocountAiToggleFlag: signal(false),
      autocountAiEnabled: signal(false),
      autocountAiToggleSetting: signal(false),
    });
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches = signal([]);
    autocountFacade.activeContext = signal({ type: AutocountContextType.None } as AutocountContext);
    jest.spyOn(autocountFacade, 'autocountAiToggleFlag').mockReturnValue(false);
    jest.spyOn(autocountFacade, 'autocountAiEnabled').mockReturnValue(false);
    jest.spyOn(autocountFacade, 'autocountAiToggleSetting').mockReturnValue(false);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockImplementation(() => signal(true)),
    });

    drawingsApi = MockService(DrawingsApi);
    drawingsApi.selectedDrawing = signal(undefined);
    drawingsApi.allActiveDrawings$ = of([]);

    autocountImageService = MockService(AutocountImageService);
    jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['__test__']));
    jest.spyOn(autocountImageService, 'generatePatternDataUrl');

    sessionStorageService = MockService(SessionStorageService, {
      get: jest.fn().mockImplementation((key: string) => {
        const rawValue = sessionStorage.getItem(key);
        if (rawValue === null) {
          return null;
        }

        return JSON.parse(rawValue);
      }),
      set: jest.fn().mockImplementation((key: string, value: unknown) => {
        sessionStorage.setItem(key, JSON.stringify(value));
      }),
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
        AutoCountEnableAiComponent,
      ],
      declarations: [
        AutoCountSidePanelComponent,
        MockComponent(AutoCountEditableNameComponent),
        MockComponent(AutocountReviewOnDrawingComponent),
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
        { provide: SessionStorageService, useValue: sessionStorageService },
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
    it('should render AI AutoCount toggle when the toggle flag is enabled', () => {
      jest.spyOn(autocountFacade, 'autocountAiToggleFlag').mockReturnValue(true);

      createComponent();

      expect(fixture.debugElement.query(By.directive(AutoCountEnableAiComponent))).toBeTruthy();
    });

    it('should not render AI AutoCount toggle when the toggle flag is disabled', () => {
      createComponent();

      expect(fixture.debugElement.query(By.directive(AutoCountEnableAiComponent))).toBeNull();
    });

    it('should initialize automatedSearchResults and customSearchResults lists', () => {
      const automatedSearchResultA: SearchResult = {
        searchId: '_automated_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: 'A',
        workspaceName: '_workspaceName_',
        isAutomated: true,
        isAutoScheduleDetection: false,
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
      };
      const automatedSearchResultB = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_B',
        name: 'B',
        category: PatternSymbolCategory.OutletsAndReceptacles,
      };
      const automatedSearchResultNoName = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_C',
        name: undefined,
        category: PatternSymbolCategory.SwitchesAndSensors,
      };

      const automatedSearch_Communications_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_E',
        name: 'E',
        category: PatternSymbolCategory.Communications,
      };
      const automatedSearch_FireAlarm_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_F',
        name: 'F',
        category: PatternSymbolCategory.FireAlarm,
      };
      const automatedSearch_LightingFixtures_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_G',
        name: 'G',
        category: PatternSymbolCategory.LightingFixtures,
      };
      const automatedSearch_MotorizedAndHVACEquipment_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_H',
        name: 'H',
        category: PatternSymbolCategory.MotorizedAndHvacEquipment,
      };
      const automatedSearch_MotorsAndControls_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_I',
        name: 'I',
        category: PatternSymbolCategory.MotorsAndControls,
      };
      const automatedSearch_PowerDistributionEquipment_Category = {
        ...automatedSearchResultA,
        searchId: '_automated_searchId_J',
        name: 'J',
        category: PatternSymbolCategory.PowerDistributionEquipment,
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

      expect(component.searchGroups()).toEqual([
        {
          category: PatternSymbolCategory.LightingFixtures,
          categoryLabel: `${featureScopeName}.categories.LIGHTING_FIXTURES`,
          collapsed: false,
          searches: [automatedSearch_LightingFixtures_Category],
        },
        {
          category: PatternSymbolCategory.OutletsAndReceptacles,
          categoryLabel: `${featureScopeName}.categories.OUTLETS_AND_RECEPTACLES`,
          collapsed: false,
          searches: [automatedSearchResultB],
        },
        {
          category: PatternSymbolCategory.SwitchesAndSensors,
          categoryLabel: `${featureScopeName}.categories.SWITCHES_AND_SENSORS`,
          collapsed: false,
          searches: [automatedSearchResultNoName],
        },
        {
          category: PatternSymbolCategory.MotorsAndControls,
          categoryLabel: `${featureScopeName}.categories.MOTORS_AND_CONTROLS`,
          collapsed: false,
          searches: [automatedSearch_MotorsAndControls_Category],
        },
        {
          category: PatternSymbolCategory.MotorizedAndHvacEquipment,
          categoryLabel: `${featureScopeName}.categories.MOTORIZED_AND_HVAC_EQUIPMENT`,
          collapsed: false,
          searches: [automatedSearch_MotorizedAndHVACEquipment_Category],
        },
        {
          category: PatternSymbolCategory.FireAlarm,
          categoryLabel: `${featureScopeName}.categories.FIRE_ALARM`,
          collapsed: false,
          searches: [automatedSearch_FireAlarm_Category],
        },
        {
          category: PatternSymbolCategory.PowerDistributionEquipment,
          categoryLabel: `${featureScopeName}.categories.POWER_DISTRIBUTION_EQUIPMENT`,
          collapsed: false,
          searches: [automatedSearch_PowerDistributionEquipment_Category],
        },
        {
          category: PatternSymbolCategory.Communications,
          categoryLabel: `${featureScopeName}.categories.COMMUNICATIONS`,
          collapsed: false,
          searches: [automatedSearch_Communications_Category],
        },
        {
          category: null,
          categoryLabel: `${featureScopeName}.uncategorized`,
          collapsed: false,
          searches: [searchResult, automatedSearchResultA],
        },
      ]);
    });

    it('should not initialize lists when active drawing searches is Empty', async () => {
      autocountFacade.activeDrawingSearches = signal([]);
      createComponent();

      const generatePatternDataUrlSpy = jest.spyOn(autocountImageService, 'generatePatternDataUrl');

      await fixture.whenStable();

      expect(generatePatternDataUrlSpy).not.toHaveBeenCalled();
      expect(component.searchGroups()).toEqual([]);
    });

    it('should not initialize lists when active drawing searches is undefined', async () => {
      autocountFacade.activeDrawingSearches = signal(undefined);
      createComponent();

      const generatePatternDataUrlSpy = jest.spyOn(autocountImageService, 'generatePatternDataUrl');

      await fixture.whenStable();

      expect(generatePatternDataUrlSpy).not.toHaveBeenCalled();
      expect(component.searchGroups()).toEqual([]);
      expect(component.searchGroups()).toEqual([]);
    });
  });

  describe('init', () => {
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

  describe('display-grid width sync', () => {
    it('should set displayGridWidthPx to the max scrollWidth across display grids', () => {
      const secondSearch = {
        ...searchResult,
        searchId: 'search-2',
        name: 'search-2',
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([searchResult, secondSearch]);
      createComponent();

      const displayGrids = Array.from(fixture.nativeElement.querySelectorAll('.display-grid')) as HTMLElement[];
      expect(displayGrids.length).toBeGreaterThan(1);

      Object.defineProperty(displayGrids[0], 'scrollWidth', { configurable: true, get: () => 96 });
      Object.defineProperty(displayGrids[1], 'scrollWidth', { configurable: true, get: () => 144 });

      component['updateDisplayGridWidth']();

      expect(component.displayGridWidthPx).toBe(144);
    });

    it('should clear displayGridWidthPx when no display grids are rendered', () => {
      autocountFacade.activeDrawingSearches = signal([]);
      createComponent();

      component['updateDisplayGridWidth']();

      expect(component.displayGridWidthPx).toBeUndefined();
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

    it('should set reviewPrimarySearchId and clear reviewSubSearchId when search is done', () => {
      // Arrange
      createComponent();

      // Act
      component.onShowSearchResult(searchResult);

      // Assert
      expect(component.reviewPrimarySearchId()).toBe(searchResult.searchId);
      expect(component.reviewSubSearchId()).toBeUndefined();
    });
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

    it('should set reviewPrimarySearchId and reviewSubSearchId signals when sub-search is done', () => {
      // Act
      component.onShowSubSearchResult('searchId', subSearchResult);

      // Assert
      expect(component.reviewPrimarySearchId()).toBe('searchId');
      expect(component.reviewSubSearchId()).toBe(subSearchResult.searchId);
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

    describe('PatternSymbolCategory translations', () => {
      it('should translate OutletsAndReceptacles category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.OutletsAndReceptacles,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.OUTLETS_AND_RECEPTACLES`);
      });

      it('should translate SwitchesAndSensors category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.SwitchesAndSensors,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.SwitchesAndSensors);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.SWITCHES_AND_SENSORS`);
      });

      it('should translate Communications category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.Communications,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.Communications);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.COMMUNICATIONS`);
      });

      it('should translate FireAlarm category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.FireAlarm,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.FireAlarm);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.FIRE_ALARM`);
      });

      it('should translate LightingFixtures category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.LightingFixtures,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.LightingFixtures);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.LIGHTING_FIXTURES`);
      });

      it('should translate MotorizedAndHvacEquipment category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.MotorizedAndHvacEquipment,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.MotorizedAndHvacEquipment);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.MOTORIZED_AND_HVAC_EQUIPMENT`);
      });

      it('should translate MotorsAndControls category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.MotorsAndControls,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.MotorsAndControls);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.MOTORS_AND_CONTROLS`);
      });

      it('should translate PowerDistributionEquipment category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.PowerDistributionEquipment,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.PowerDistributionEquipment);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.POWER_DISTRIBUTION_EQUIPMENT`);
      });

      it('should return empty string for Undefined category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: null,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(null);
        expect(results[0].categoryLabel).toBe('autoCount.uncategorized');
      });
    });

    describe('PatternSymbolCategory translations', () => {
      it('should translate a valid schedule category', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: PatternSymbolCategory.ControlsAndSensors,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(PatternSymbolCategory.ControlsAndSensors);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.categories.CONTROLS_AND_SENSORS`);
      });

      it('should return uncategorized translation when category is empty string', () => {
        const automatedSearch_Autocount = {
          searchId: '_automated_searchId_A',
          userId: '_userId_',
          url: '_url_',
          name: 'Autocount Search',
          isAutomated: true,
          isDone: true,
          category: null,
        } as SearchResult;

        autocountFacade.activeDrawingSearches = signal([automatedSearch_Autocount]);

        createComponent();

        const results = component.searchGroups();

        // Autocount category should come first
        expect(results[0].category).toBe(null);
        expect(results[0].categoryLabel).toBe(`${featureScopeName}.uncategorized`);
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
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const automatedSearch_Autocount_LightingFixtures = {
        searchId: '_automated_searchId_B',
        userId: '_userId_',
        url: '_url_',
        name: 'Autocount Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.LightingFixtures,
      } as SearchResult;

      const automatedSearch_Schedule_LightingFixtures = {
        searchId: '_automated_searchId_C',
        userId: '_userId_',
        url: '_url_',
        name: 'Schedule Lighting Fixtures',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.LightingFixtures,
      } as SearchResult;

      const automatedSearch_Schedule_Security = {
        searchId: '_automated_searchId_D',
        userId: '_userId_',
        url: '_url_',
        name: 'Schedule Security',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.Security,
      } as SearchResult;

      const automatedSearch_Schedule_Dampers = {
        searchId: '_automated_searchId_E',
        userId: '_userId_',
        url: '_url_',
        name: 'Schedule Dampers',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.Dampers,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([
        automatedSearch_Autocount,
        automatedSearch_Schedule_Dampers,
        automatedSearch_Autocount_LightingFixtures,
        automatedSearch_Schedule_LightingFixtures,
        automatedSearch_Schedule_Security,
      ]);

      createComponent();

      const results = component.searchGroups();

      // Schedule categories should be sorted according to defined order

      expect(results[0].category).toBe(PatternSymbolCategory.LightingFixtures);
      expect(results[0].categoryLabel).toEqual('autoCount.categories.LIGHTING_FIXTURES');

      expect(results[1].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
      expect(results[1].categoryLabel).toEqual('autoCount.categories.OUTLETS_AND_RECEPTACLES');

      expect(results[2].category).toBe(PatternSymbolCategory.Security);
      expect(results[2].categoryLabel).toEqual('autoCount.categories.SECURITY');

      expect(results[3].category).toBe(PatternSymbolCategory.Dampers);
      expect(results[3].categoryLabel).toEqual('autoCount.categories.DAMPERS');
    });

    it('should sort only autocount in specified order', () => {
      const automatedSearch_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.SwitchesAndSensors,
      } as SearchResult;

      const automatedSearch_Uncategorized = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'Dampers',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.Dampers,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch_Uncategorized, automatedSearch_Autocount]);

      createComponent();

      const results = component.searchGroups();

      // Autocount category should come first
      expect(results[0].category).toBe(PatternSymbolCategory.SwitchesAndSensors);
      expect(results[0].categoryLabel).toEqual('autoCount.categories.SWITCHES_AND_SENSORS');
    });

    it('should combine autocount and schedule switches and outlets into one category', () => {
      const switches_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.SwitchesAndSensors,
      } as SearchResult;

      const switches_Schedule = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensorsSchedule',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.SwitchesAndSensors,
      } as SearchResult;

      const outlets_Autocount = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const outlets_Schedule = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensorsSchedule',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([
        switches_Autocount,
        switches_Schedule,
        outlets_Autocount,
        outlets_Schedule,
      ]);

      createComponent();

      const results = component.searchGroups();

      expect(results.length).toBe(2);

      expect(results[0].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
      expect(results[0].searches).toEqual([outlets_Autocount, outlets_Schedule]);

      expect(results[1].category).toBe(PatternSymbolCategory.SwitchesAndSensors);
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
        category: 'SomeUnknownCategory' as PatternSymbolCategory,
      } as SearchResult;

      const switches_Schedule = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensorsSchedule',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.SwitchesAndSensors,
      } as SearchResult;

      const outlets_Autocount = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'SwitchesAndSensors',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([switches_Schedule, unknownCategory, outlets_Autocount]);

      createComponent();

      const results = component.searchGroups();

      expect(results.length).toBe(3);

      expect(results[2].category).toBe('SomeUnknownCategory' as PatternSymbolCategory);
    });

    it('should sort searches alphabetically by name within each category', () => {
      const search_Zebra = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'Zebra Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_Alpha = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'Alpha Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_Beta = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'Beta Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_Null = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: null,
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_undefined = {
        searchId: '5',
        userId: '_userId_',
        url: '_url_',
        name: undefined,
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const search_empty = {
        searchId: '6',
        userId: '_userId_',
        url: '_url_',
        name: '',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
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

      const results = component.searchGroups();

      expect(results.length).toBe(1);
      expect(results[0].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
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
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      const search_uppercase = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'ALPHA',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      const search_mixed = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'Beta',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([search_lowercase, search_uppercase, search_mixed]);

      createComponent();

      const results = component.searchGroups();

      expect(results.length).toBe(1);
      expect(results[0].searches).toEqual([
        search_uppercase, // ALPHA
        search_mixed, // Beta
        search_lowercase, // zebra
      ]);
    });

    it('should default all new groups to collapsed: false when sessionStorage is empty', () => {
      const automatedSearch = {
        searchId: 'search-1',
        userId: '_userId_',
        url: '_url_',
        name: 'Fire Alarm Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch]);
      createComponent();

      expect(component.searchGroups()[0].collapsed).toBe(false);
    });

    it('should sort searches alphabetically within each category independently', () => {
      const outlets_Zebra = {
        searchId: '1',
        userId: '_userId_',
        url: '_url_',
        name: 'Zebra',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const outlets_Alpha = {
        searchId: '2',
        userId: '_userId_',
        url: '_url_',
        name: 'Alpha',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      const fireAlarm_Yellow = {
        searchId: '3',
        userId: '_userId_',
        url: '_url_',
        name: 'Yellow',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      const fireAlarm_Green = {
        searchId: '4',
        userId: '_userId_',
        url: '_url_',
        name: 'Green',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([outlets_Zebra, fireAlarm_Yellow, outlets_Alpha, fireAlarm_Green]);

      createComponent();

      const results = component.searchGroups();

      expect(results.length).toBe(2);

      // OutletsAndReceptacles should be first (based on category order)
      expect(results[0].category).toBe(PatternSymbolCategory.OutletsAndReceptacles);
      expect(results[0].searches).toEqual([outlets_Alpha, outlets_Zebra]);

      // FireAlarm should be second
      expect(results[1].category).toBe(PatternSymbolCategory.FireAlarm);
      expect(results[1].searches).toEqual([fireAlarm_Green, fireAlarm_Yellow]);
    });
  });

  describe('showReviewPanel', () => {
    it('should return true when context is ReviewingOnDrawing', () => {
      // Arrange
      autocountFacade.activeContext = signal({ type: AutocountContextType.ReviewingOnDrawing } as AutocountContext);

      // Act
      createComponent();

      // Assert
      expect(component.showReviewPanel()).toBe(true);
    });

    it('should return true when context is AddingMissedSymbols', () => {
      // Arrange
      autocountFacade.activeContext = signal({ type: AutocountContextType.AddingMissedSymbols } as AutocountContext);

      // Act
      createComponent();

      // Assert
      expect(component.showReviewPanel()).toBe(true);
    });

    it('should return false when context is ListingResults', () => {
      // Arrange
      autocountFacade.activeContext = signal({ type: AutocountContextType.ListingResults } as AutocountContext);

      // Act
      createComponent();

      // Assert
      expect(component.showReviewPanel()).toBe(false);
    });

    it('should return false when context is None', () => {
      // Arrange
      autocountFacade.activeContext = signal({ type: AutocountContextType.None } as AutocountContext);

      // Act
      createComponent();

      // Assert
      expect(component.showReviewPanel()).toBe(false);
    });
  });

  describe('onCloseReviewPanel', () => {
    it('should call closeContext on the facade', () => {
      // Arrange
      createComponent();

      // Act
      component.onCloseReviewPanel();

      // Assert
      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });

  describe('onReviewInGrid', () => {
    it('should emit reviewInGridClicked with the provided event', () => {
      // Arrange
      createComponent();
      jest.spyOn(component.reviewInGridClicked, 'emit');
      const event = { searchId: 'search-123', subSearchId: 'sub-456' };

      // Act
      component.onReviewInGrid(event);

      // Assert
      expect(component.reviewInGridClicked.emit).toHaveBeenCalledWith(event);
    });

    it('should emit reviewInGridClicked with undefined subSearchId when not provided', () => {
      // Arrange
      createComponent();
      jest.spyOn(component.reviewInGridClicked, 'emit');
      const event = { searchId: 'search-123', subSearchId: undefined };

      // Act
      component.onReviewInGrid(event);

      // Assert
      expect(component.reviewInGridClicked.emit).toHaveBeenCalledWith({
        searchId: 'search-123',
        subSearchId: undefined,
      });
    });
  });

  describe('onReviewOnDrawing', () => {
    it('should call reviewOnDrawing on the facade', () => {
      // Arrange
      createComponent();

      // Act
      component.onReviewOnDrawing();

      // Assert
      expect(autocountFacade.reviewOnDrawing).toHaveBeenCalled();
    });
  });

  describe('toggleCategoryCollapsed', () => {
    beforeEach(() => {
      sessionStorage.clear();
    });

    afterEach(() => {
      sessionStorage.clear();
    });

    it('should mark a category as collapsed and persist to sessionStorage', () => {
      createComponent();

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);

      const stored: string[] = JSON.parse(sessionStorage.getItem(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY));
      expect(stored).toContain(PatternSymbolCategory.FireAlarm);
    });

    it('should remove a category from collapsed state when toggled a second time', () => {
      createComponent();

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);
      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);

      const stored: string[] = JSON.parse(sessionStorage.getItem(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY));
      expect(stored).not.toContain(PatternSymbolCategory.FireAlarm);
    });

    it('should update automatedSearchResults collapsed flag to true when the category is toggled', () => {
      const automatedSearch = {
        searchId: 'search-1',
        userId: '_userId_',
        url: '_url_',
        name: 'Fire Alarm Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch]);
      createComponent();

      expect(component.searchGroups()[0].collapsed).toBe(false);

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);

      expect(component.searchGroups()[0].collapsed).toBe(true);
    });

    it('should restore automatedSearchResults collapsed flag to false when the category is toggled again', () => {
      const automatedSearch = {
        searchId: 'search-1',
        userId: '_userId_',
        url: '_url_',
        name: 'Fire Alarm Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch]);
      createComponent();

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);
      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);

      expect(component.searchGroups()[0].collapsed).toBe(false);
    });

    it('should update customSearchResults collapsed flag to true when Undefined category is toggled', () => {
      autocountFacade.activeDrawingSearches = signal([searchResult]);
      createComponent();

      expect(component.searchGroups().find((x) => !x.category).collapsed).toBe(false);

      component.toggleCategoryCollapsed(null);

      expect(component.searchGroups().find((x) => !x.category).collapsed).toBe(true);
    });

    it('should only affect the toggled category and leave others unchanged', () => {
      const fireAlarmSearch = {
        searchId: 'search-fire',
        userId: '_userId_',
        url: '_url_',
        name: 'Fire Alarm',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      const outletsSearch = {
        searchId: 'search-outlets',
        userId: '_userId_',
        url: '_url_',
        name: 'Outlets',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.OutletsAndReceptacles,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([fireAlarmSearch, outletsSearch]);
      createComponent();

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);

      const results = component.searchGroups();
      const fireAlarmGroup = results.find((r) => r.category === PatternSymbolCategory.FireAlarm);
      const outletsGroup = results.find((r) => r.category === PatternSymbolCategory.OutletsAndReceptacles);

      expect(fireAlarmGroup.collapsed).toBe(true);
      expect(outletsGroup.collapsed).toBe(false);
    });

    it('should restore collapsed state from sessionStorage when a new component instance is created (panel reopen)', () => {
      sessionStorage.setItem(
        AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY,
        JSON.stringify([PatternSymbolCategory.FireAlarm])
      );

      const automatedSearch = {
        searchId: 'search-1',
        userId: '_userId_',
        url: '_url_',
        name: 'Fire Alarm Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch]);
      createComponent();

      expect(component.searchGroups()[0].collapsed).toBe(true);
    });

    it('should persist collapsed state across component destroy and recreate (simulates panel close and reopen)', () => {
      const automatedSearch = {
        searchId: 'search-1',
        userId: '_userId_',
        url: '_url_',
        name: 'Fire Alarm Search',
        isAutomated: true,
        isDone: true,
        category: PatternSymbolCategory.FireAlarm,
      } as SearchResult;

      autocountFacade.activeDrawingSearches = signal([automatedSearch]);
      createComponent();

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);
      expect(component.searchGroups()[0].collapsed).toBe(true);

      // Simulate panel close (component destroy) and reopen (component recreate)
      fixture.destroy();
      createComponent();

      expect(component.searchGroups()[0].collapsed).toBe(true);
    });

    it('should persist multiple collapsed categories to sessionStorage independently', () => {
      createComponent();

      component.toggleCategoryCollapsed(PatternSymbolCategory.FireAlarm);
      component.toggleCategoryCollapsed(PatternSymbolCategory.OutletsAndReceptacles);

      const stored: string[] = JSON.parse(sessionStorage.getItem(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY));
      expect(stored).toContain(PatternSymbolCategory.FireAlarm);
      expect(stored).toContain(PatternSymbolCategory.OutletsAndReceptacles);
    });
  });
});
