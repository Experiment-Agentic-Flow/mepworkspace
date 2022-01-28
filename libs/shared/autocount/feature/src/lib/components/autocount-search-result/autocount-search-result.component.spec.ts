import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DxoTooltipTestDoubleComponent, DxSliderTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { ResultsToDraw, Match, SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of, ReplaySubject } from 'rxjs';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutoCountSearchResultComponent } from './autocount-search-result.component';
import * as _ from 'lodash';
import { SearchResultService } from '../../application-services/search-result.service';

describe('AutoCountSearchResultComponent', () => {
  let component: AutoCountSearchResultComponent;
  let fixture: ComponentFixture<AutoCountSearchResultComponent>;
  let autocountFacade: AutocountFacade;
  let searchResultService: SearchResultService;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule],
      declarations: [
        AutoCountSearchResultComponent,
        MockComponent(AutocountResultMatchesComponent),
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

  describe('init', () => {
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
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: true,
          imgDataURL: '',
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
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      expect(component.searchId).toEqual(searchResult.searchId);
    });

    it('should set filtered matches as empty if no searchResults are returned', () => {
      autocountFacade.activeDrawingSearches$ = of([]);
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

    it('should set match.selected for all matches', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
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

    it('should not select primary search matches if primary search has confidence = 0.01', () => {
      searchResult.confidence = 0.01;

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      expect(component.filteredMatches).toEqual(searchResult.matches);
    });

    it('should filter and sort matches when searchResults$ emit again', () => {
      const autocountFacade = TestBed.inject(AutocountFacade);
      const searchResultSubject = new ReplaySubject<[SearchResult]>(1);
      autocountFacade.activeDrawingSearches$ = searchResultSubject.asObservable();
      searchResultSubject.next([searchResult]);

      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const spy = spyOn<any>(component, 'sortAndFilterMatches');

      component.init(searchResult.searchId);
      expect(spy).toHaveBeenCalledWith(searchResult);

      const searchResultClone = _.cloneDeep(searchResult);
      searchResultClone.matches[1].selected = false;
      searchResultSubject.next([searchResultClone]);
      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith(searchResultClone);
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should not filter and sort matches when searchResults$ second emit cannot found', () => {
      const autocountFacade = TestBed.inject(AutocountFacade);
      const searchResultSubject = new ReplaySubject<[SearchResult]>(1);
      autocountFacade.activeDrawingSearches$ = searchResultSubject.asObservable();
      searchResultSubject.next([searchResult]);

      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const spy = spyOn<any>(component, 'sortAndFilterMatches');

      component.init(searchResult.searchId);
      expect(spy).toHaveBeenCalledWith(searchResult);

      const searchResultClone = _.cloneDeep(searchResult);
      searchResultClone.matches[1].selected = false;
      searchResultClone.searchId = '__otherId__';
      searchResultSubject.next([searchResultClone]);

      fixture.detectChanges();

      expect(spy).not.toHaveBeenCalledWith(searchResultClone);
      expect(spy).toHaveBeenCalledTimes(1);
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

      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;

      component.init(searchResult.searchId, subSearchId);

      fixture.detectChanges();

      expect(component.searchId).toEqual(searchResult.searchId);
      expect(component.searchResult.searchId).toEqual(subSearchId);
      expect(component.subSearchId).toEqual(subSearchId);
    });

    it('should set the subSearchResult as searchResult when searchResults$ emit again', () => {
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

      const searchResultSubject = new ReplaySubject<[SearchResult]>(1);
      autocountFacade.activeDrawingSearches$ = searchResultSubject.asObservable();
      searchResultSubject.next([searchResult]);

      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId, subSearchId);

      searchResultSubject.next([searchResult]);

      expect(component.searchId).toEqual(searchResult.searchId);
      expect(component.searchResult.searchId).toEqual(subSearchId);
      expect(component.subSearchId).toEqual(subSearchId);
    });
  });

  describe('selectAll', () => {
    it('should select all filtered matches if given state is true', () => {
      component.filteredMatches = [{ selected: false }, { selected: true }, { selected: false }] as Match[];
      component.selectAll(true);
      expect(component.filteredMatches.every((m) => m.selected)).toBe(true);
    });

    it('should deselect all filtered matches if given state is false', () => {
      component.filteredMatches = [{ selected: false }, { selected: true }, { selected: false }] as Match[];
      component.selectAll(false);
      expect(component.filteredMatches.every((m) => m.selected)).toBe(false);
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
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: true,
          imgDataURL: '',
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

    it('should select primary search matches by confidence', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedMatches = matches.map((match) => ({ ...match })).sort((a, b) => b.confidence - a.confidence);
      selectedMatches.forEach((match) => (match.selected = match.confidence * 100 >= 90));

      component.init(searchResult.searchId);

      component.onChangedSearchConfidence(90);

      expect(component.filteredMatches).toEqual(selectedMatches);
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
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const reviewResult: ResultsToDraw = {
        searchId: searchResult.searchId,
        matches: searchResult.matches,
      };

      const reviewOnDrawingSpy = spyOn(component.reviewOnDrawing, 'emit');

      component.onReviewOnDrawing();

      expect(reviewOnDrawingSpy).toHaveBeenCalledWith(reviewResult);
    });
  });

  describe('onDrawSearchResults', () => {
    let searchResult: SearchResult;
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
    });

    it('should emit onDrawSearchResults', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);
      const filteredMatches = searchResult.matches.filter((match) => !match.counted);

      const resultsToDraw: ResultsToDraw = {
        searchId: searchResult.searchId,
        matches: filteredMatches,
      };

      const drawAutoCountResultsSpy = spyOn(component.drawAutoCountResults, 'emit');

      component.onDrawSearchResults();

      expect(drawAutoCountResultsSpy).toHaveBeenCalledWith(resultsToDraw);
    });

    it('should emit close search results modal on drawSearchResults', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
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
          selected: true,
          imgDataURL: '',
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
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({});
    });
  });
});
