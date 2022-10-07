import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxScrollViewTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NEVER, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AutocountRepeatSearchComponent } from './autocount-repeat-search.component';
import { hot } from 'jasmine-marbles';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SearchResultService } from '../../application-services/search-result.service';

describe('AutocountRepeatSearchComponent', () => {
  let component: AutocountRepeatSearchComponent;
  let fixture: ComponentFixture<AutocountRepeatSearchComponent>;
  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let searchResultService: SearchResultService;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches$ = NEVER;

    stateService = MockService(StateService);
    stateService.activeDrawing$ = NEVER;
    stateService.allDrawings$ = NEVER;

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutocountRepeatSearchComponent, DxScrollViewTestDoubleComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
        {
          provide: SearchResultService,
          useValue: searchResultService,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    initComponent();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AutocountRepeatSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('init', () => {
    it('should filter search results', () => {
      const searchResults: SearchResult[] = [
        { isDone: true, isRepeatable: true } as SearchResult,
        { isDone: false, isRepeatable: false } as SearchResult,
      ];

      autocountFacade.activeDrawingSearches$ = hot('-a|', { a: searchResults });

      initComponent();

      expect(component.searchResults$).toBeObservable(
        hot('-a|', { a: searchResults.filter((s) => s.isDone && s.isRepeatable) })
      );
    });

    it('should filter drawings and exclude actual drawing', () => {
      const actualDrawing: Drawing = { id: 'drawingId1', isDigitalDrawing: true, pngPath: 'pngPath_1' } as Drawing;
      const drawings: Drawing[] = [
        actualDrawing,
        { id: 'drawingId2', isDigitalDrawing: false, pngPath: 'pngPath:2' } as Drawing,
        { id: 'drawingId3', isDigitalDrawing: true, pngPath: 'pngPath:3' } as Drawing,
      ];

      stateService.activeDrawing$ = of(actualDrawing);
      stateService.allDrawings$ = hot('-a|', { a: drawings });

      initComponent();

      expect(component.allDrawings$).toBeObservable(
        hot('-a|', { a: drawings.filter((d) => d.isDigitalDrawing && d.pngPath && d.id !== actualDrawing.id) })
      );
    });

    it('should not emit value when activeDrawing is undefined', () => {
      const drawings: Drawing[] = [
        { id: 'drawingId1', isDigitalDrawing: false, pngPath: 'pngPath:1' } as Drawing,
        { id: 'drawingId2', isDigitalDrawing: true, pngPath: 'pngPath:2' } as Drawing,
      ];

      stateService.activeDrawing$ = of(undefined);
      stateService.allDrawings$ = hot('-a|', { a: drawings });

      initComponent();

      expect(component.allDrawings$).toBeObservable(hot('--|'));
    });
  });

  describe('onCancel', () => {
    it('should emit close', () => {
      const cancelSpy = spyOn(component.close, 'emit');

      component.onCancel();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should reset selected items for searches and drawings', () => {
      component.selectedSearches = new Set(['searchId1', 'searchId2']);
      component.selectedDrawings = new Set(['drawingsId1', 'drawingId2']);

      component.onCancel();

      expect([...component.selectedSearches]).toEqual([]);
      expect([...component.selectedDrawings]).toEqual([]);
    });
  });

  describe('onSearch', () => {
    it('should repeat selected searches on multiple drawings', () => {
      const searchIds = ['searchId1', 'searchId2'];
      const targets = ['fileUrl1', 'fileUrl2'];

      component.selectedSearches = new Set(searchIds);
      component.selectedDrawings = new Set([...targets]);

      spyOn(component.close, 'emit');

      component.onSearch();

      expect(autocountFacade.repeatSearches).toHaveBeenCalledWith(searchIds, [
        { fileUrl: 'fileUrl1' },
        { fileUrl: 'fileUrl2' },
      ]);

      expect([...component.selectedSearches]).toEqual([]);
      expect([...component.selectedDrawings]).toEqual([]);
    });

    it('should emit close', () => {
      const searchIds = ['searchId1', 'searchId2'];
      const targets = ['fileUrl1', 'fileUrl2'];

      component.selectedSearches = new Set(searchIds);
      component.selectedDrawings = new Set(targets);

      const cancelSpy = spyOn(component.close, 'emit');

      component.onSearch();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should reset selected searches and drawings', () => {
      const searchIds = ['searchId1', 'searchId2'];
      const targets = ['fileUrl1', 'fileUrl2'];

      component.selectedSearches = new Set(searchIds);
      component.selectedDrawings = new Set(targets);

      component.onCancel();

      expect([...component.selectedSearches]).toEqual([]);
      expect([...component.selectedDrawings]).toEqual([]);
    });
  });

  describe('getSearchTitle()', () => {
    it('should call SearchResultService to get title of search result', () => {
      initComponent();
      component.getSearchTitle({} as SearchResult);
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({} as any);
    });
  });

  describe('onSearchResultItemClicked()', () => {
    it('should add searchId into selectedSearches collection', () => {
      component.onSearchResultItemClicked({ searchId: 'searchId' } as SearchResult);

      expect(component.selectedSearches.size).toEqual(1);
      expect([...component.selectedSearches.values()]).toEqual(['searchId']);
    });

    it('should remove searchId from the selectedSearches collection if it is added', () => {
      component.selectedSearches = new Set(['searchId_1', 'searchId_2']);

      component.onSearchResultItemClicked({ searchId: 'searchId_1' } as SearchResult);

      expect(component.selectedSearches.size).toEqual(1);
      expect([...component.selectedSearches.values()]).toEqual(['searchId_2']);
    });
  });

  describe('onDrawingItemClicked()', () => {
    it('should add searchId into selectedDrawings collection', () => {
      component.onDrawingItemClicked({ pngPath: 'pngPath' } as Drawing);

      expect(component.selectedDrawings.size).toEqual(1);
      expect([...component.selectedDrawings.values()]).toEqual(['pngPath']);
    });

    it('should remove drawing pngPath from the selectedDrawings collection if it is added', () => {
      component.selectedDrawings = new Set(['pngPath_1', 'pngPath_2']);

      component.onDrawingItemClicked({ pngPath: 'pngPath_1' } as Drawing);

      expect(component.selectedDrawings.size).toEqual(1);
      expect([...component.selectedDrawings.values()]).toEqual(['pngPath_2']);
    });
  });
});
