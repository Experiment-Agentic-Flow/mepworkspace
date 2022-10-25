import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  DxoTooltipTestDoubleComponent,
  DxSliderTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  ResultsToDraw,
  Match,
  SearchResult,
  MatchExtended,
  SelectedMatch,
  PatternSearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { NEVER, of } from 'rxjs';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutoCountSearchResultComponent } from './autocount-search-result.component';
import { SearchResultService } from '../../application-services/search-result.service';
import { CropImageService } from '../../application-services/crop-image.service';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

describe('AutoCountSearchResultComponent', () => {
  let component: AutoCountSearchResultComponent;
  let fixture: ComponentFixture<AutoCountSearchResultComponent>;
  let autocountFacade: AutocountFacade;
  let stylesFacade: StylesFacade;
  let searchResultService: SearchResultService;
  let cropImageService: CropImageService;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    stylesFacade = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacade);
    stylesFacade.activeStyleId$ = NEVER;
    stylesFacade.styles$ = NEVER;

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    cropImageService = MockService(CropImageService);
    spyOn(cropImageService, 'getDataUrls').and.returnValue(Promise.resolve(['__test__']));

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule],
      declarations: [
        AutoCountSearchResultComponent,
        MockComponent(AutocountResultMatchesComponent),
        MockComponent(StyleSelectorComponent),
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: SearchResultService,
          useValue: searchResultService,
        },
        {
          provide: CropImageService,
          useValue: cropImageService,
        },
        {
          provide: StylesFacade,
          useValue: stylesFacade,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSearchResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClose', () => {
    it('should emit close', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.onClose();

      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('onEditSearch', () => {
    it('should emit editSearch', () => {
      const editSearchSpy = spyOn(component.editSearch, 'emit');

      component.onEditSearch();

      expect(editSearchSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectedAutoCountStyleChanged', () => {
    it('should set selectedAutoCountStyleId when onSelectedAutoCountStyleChanged() is called', () => {
      component.onSelectedAutoCountStyleChanged('id-1');
      fixture.detectChanges();
      expect(component.selectedAutoCountStyleId).toEqual('id-1');
    });
  });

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
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };
    });

    it('should set selected search result', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });
      expect(emits[0]).toEqual(searchResult);
    });

    it('should set selected search id', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      expect(component.searchId).toEqual(searchResult.searchId);
    });

    it('should set selectedAutoCountStyleId as the active style id of the drawing', () => {
      stylesFacade.activeStyleId$ = of('active_style_id');
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      expect(component.selectedAutoCountStyleId).toEqual('active_style_id');
    });

    it('should set filtered matches as empty if no searchResults are returned', () => {
      autocountFacade.activeDrawingSearches$ = of([]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });
      expect(emits[0]).toEqual(undefined);

      expect(component.filteredMatches).toEqual([]);
    });

    it('should set sort all search result matches by confidence', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });

      expect(component.filteredMatches[0].confidence).toEqual(1.0);
      expect(component.filteredMatches[1].confidence).toEqual(0.95);
      expect(component.filteredMatches[2].confidence).toEqual(0.84);
      expect(component.filteredMatches[3].confidence).toEqual(0.8);
      expect(emits[0]).toEqual(searchResult);
    });

    it('should set match.selected for all found matches', () => {
      const selectedMatches: SelectedMatch[] = [
        {
          searchId: searchResult.searchId,
          className: 'match1',
          selected: true,
        },
        {
          searchId: searchResult.searchId,
          className: 'match2',
          selected: true,
        },
        {
          searchId: searchResult.searchId,
          className: 'match3',
          selected: true,
        },
        {
          searchId: searchResult.searchId,
          className: 'match4',
          selected: true,
        },
      ];
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });

      component.filteredMatches.forEach((match) => {
        expect(match.selected).toBeTruthy();
      });
      expect(emits[0]).toEqual(searchResult);
    });

    it('should not set match.selected if cannot find matches', () => {
      const selectedMatches: SelectedMatch[] = [
        {
          searchId: searchResult.searchId,
          className: 'match5',
          selected: true,
        },
      ];
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);
      expect(component.filteredMatches.every((m) => m.selected)).toBe(false);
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

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;

      component.init(searchResult.searchId, subSearchId);

      fixture.detectChanges();

      expect(component.searchId).toEqual(searchResult.searchId);
      expect(component.searchResult.searchId).toEqual(subSearchId);
      expect(component.subSearchId).toEqual(subSearchId);
    });

    it('should call cropImageService.getDataUrls for each filtered match', fakeAsync(() => {
      searchResult.matches[0].counted = true;
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId, undefined, 0);

      for (let i = 1; i < searchResult.matches.length; i++) {
        const match = searchResult.matches[i];
        const patternSearchArea: PatternSearchArea[] = [
          {
            patternHeight: match.height,
            patternWidth: match.width,
            patternX: match.centerX,
            patternY: match.centerY,
          },
        ];

        expect(cropImageService.getDataUrls).toHaveBeenCalledWith(patternSearchArea, searchResult.url, 100, 0);
      }
      expect(cropImageService.getDataUrls).toHaveBeenCalledTimes(3);
    }));
  });

  describe('selectAll', () => {
    let searchResult: SearchResult;
    let matches: MatchExtended[];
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
          selected: true,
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
          selected: false,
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
          selected: true,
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
          selected: false,
        },
      ];
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };

      component.filteredMatches = matches;
      component.searchResult = searchResult;
    });

    it('should select all filtered matches if given state is true', () => {
      const selectedMatches: SelectedMatch[] = [];
      component.filteredMatches.forEach((match) => {
        selectedMatches.push({
          searchId: '_searchId_',
          className: match.className,
          selected: true,
        });
      });

      component.selectAll(true);

      expect(autocountFacade.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });

    it('should deselect all filtered matches if given state is false', () => {
      const selectedMatches: SelectedMatch[] = [];
      component.filteredMatches.forEach((match) => {
        selectedMatches.push({
          searchId: '_searchId_',
          className: match.className,
          selected: false,
        });
      });

      component.selectAll(false);

      expect(autocountFacade.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('autoCountSelectAllResultsInput', () => {
    const getInput = () => fixture.nativeElement.querySelector('#autoCountSelectAllResultsInput') as HTMLInputElement;

    beforeEach(() => {
      spyOn(component, 'selectAll');
    });

    it('should be checked by default', fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of([
        {
          searchId: 'test-search-id',
          matches: [{}, {}],
        },
      ] as SearchResult[]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init('test-search-id');
      fixture.detectChanges();
      tick();

      expect(getInput().checked).toBe(true);
    }));

    it('unchecking should deselect all', () => {
      const input = getInput();
      input.checked = true;

      input.click(); // uncheck

      expect((component.selectAll as jasmine.Spy).calls.mostRecent().args[0]).toBe(false);
    });

    it('checking should select all', () => {
      const input = getInput();
      input.checked = false;

      input.click(); // check

      expect((component.selectAll as jasmine.Spy).calls.mostRecent().args[0]).toBe(true);
    });
  });

  describe('isValidDate', () => {
    it('should be a valid date', () => {
      expect(component.isValidDate('11/02/2021 07:20')).toEqual(true);
    });

    [null, undefined, '', '_test_'].forEach((value) =>
      it('should be an invalid date', () => {
        expect(component.isValidDate(value)).toBeFalsy();
      })
    );
  });

  describe('formatConfidence()', () => {
    it('result should contain %', () => {
      expect(component.formatConfidence(80)).toEqual('80%');
    });
  });

  describe('onChangedSearchConfidence()', () => {
    let searchResult: SearchResult;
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
          counted: false,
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
          counted: false,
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
          counted: false,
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
          counted: false,
        },
      ];
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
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
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };
    });

    it('should select search matches by confidence', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const selectedMatches: SelectedMatch[] = [];
      component.filteredMatches.forEach((match) => {
        const matchConfidence = match.confidence * 100;
        selectedMatches.push({
          searchId: searchResult.searchId,
          className: match.className,
          selected: matchConfidence >= 90,
        });
      });

      component.onChangedSearchConfidence(90);

      expect(autocountFacade.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('onReviewOnDrawing', () => {
    it('should emit onReviewOnDrawing', () => {
      const searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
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
            selected: true,
            imgDataURL: '',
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
            counted: false,
            selected: true,
            imgDataURL: '',
          },
        ],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const matches = searchResult.matches.map((match) => ({ ...match }));
      component.init(searchResult.searchId);

      const reviewResult: ResultsToDraw = {
        searchId: searchResult.searchId,
        matches: matches
      };

      const reviewOnDrawingSpy = spyOn(component.reviewOnDrawing, 'emit');

      component.onReviewOnDrawing();

      expect(reviewOnDrawingSpy).toHaveBeenCalledWith(reviewResult);
    });
  });

  describe('onDrawSearchResults', () => {
    let searchResult: SearchResult;
    let selectedMatches: SelectedMatch[];
    let styles: Style[];
    beforeEach(() => {
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [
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
            counted: true,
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
        ],
        rotations: [],
        styleId: null,
        subSearches: [],
        totalCounted: 0,
      };
      selectedMatches = [{ searchId: searchResult.searchId, className: 'match2', selected: true }];
      styles = [
        {
          id: '1',
          name: 'style1',
          pointStyle: 'arrow',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.DashDot,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id1',
        },
        {
          id: '2',
          name: 'style2',
          pointStyle: 'square',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.Dotted,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id2',
        },
      ];
    });

    it('onDrawSearchResults: should emit drawAutoCountResults with the selected matches and style', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.styles$ = of(styles);

      component.init(searchResult.searchId);
      const expectedMatches: MatchExtended = { ...searchResult.matches[1] };
      expectedMatches.selected = true;

      let resultsToDraw: ResultsToDraw = {
        searchId: searchResult.searchId,
        matches: [expectedMatches],
        style: styles[0],
      };

      const drawAutoCountResultsEmit = spyOn(component.drawAutoCountResults, 'emit');

      component.onDrawSearchResults();

      let latestEmit = drawAutoCountResultsEmit.calls.mostRecent().args[0];

      expect(latestEmit).toEqual(resultsToDraw);

      resultsToDraw = {
        searchId: searchResult.searchId,
        matches: [expectedMatches],
        style: styles[1],
      };

      component.onSelectedAutoCountStyleChanged('2');
      fixture.detectChanges();
      component.onDrawSearchResults();

      latestEmit = drawAutoCountResultsEmit.calls.mostRecent().args[0];

      expect(latestEmit).toEqual(resultsToDraw);
    });

    it('should emit close search results modal on drawSearchResults', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const closedSpy = spyOn(component.close, 'emit');

      component.onDrawSearchResults();

      expect(closedSpy).toHaveBeenCalled();
    });

    it('should not emit onDrawSearchResults if no matches are selected', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const drawAutoCountResultsSpy = spyOn(component.drawAutoCountResults, 'emit');
      component.filteredMatches.forEach((match) => {
        match.selected = false;
      });

      component.onDrawSearchResults();

      expect(drawAutoCountResultsSpy).not.toHaveBeenCalled();
    });
  });

  describe('onDefineSecondarySearchArea()', () => {
    let searchResult: SearchResult;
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
          counted: false,
        },
      ];

      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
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
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };
    });

    it('should emit defineSecondarySearchArea and close modal window', () => {
      const match = matches[0];

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const closedSpy = spyOn(component.close, 'emit');
      const defineSecondarySearchAreaSpy = spyOn(component.defineSecondarySearchArea, 'emit');

      component.init(searchResult.searchId);
      component.onDefineSecondarySearchArea(match);

      expect(defineSecondarySearchAreaSpy).toHaveBeenCalledWith({
        centerX: match.centerX,
        centerY: match.centerY,
        height: match.height,
        searchId: searchResult.searchId,
        width: match.width,
        orientation: match.orientation,
      });
      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('onUpdateMatchesList()', () => {
    it('should update remainingSelectionCount on matches list update', () => {
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onUpdateMatchesList(4);

      expect(component.remainingSelectionCount).toEqual(4);
    });
  });

  describe('getSearchTitle()', () => {
    it('should call SearchResultService to get title of search result', () => {
      component.getSearchTitle({} as SearchResult);
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({} as any);
    });
  });
});
