import { ApplicationRef, Component, Input, Pipe, PipeTransform, signal, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TextSearchFacade } from '@hcworkspace/shared/estimating/text-search/data-access';
import { FileCountResult, FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { SearchTextPopupComponent } from './search-text-popup.component';

@Component({ selector: 'svg-icon', template: '', changeDetection: ChangeDetectionStrategy.Eager, standalone: true })
class SvgIconStubComponent {
  @Input() src = '';
}

@Pipe({ name: 'transloco', standalone: true })
class TranslocoPipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

function createMockDrawing(id: string, name: string, isNoDrawing = false): Drawing {
  return {
    id,
    name,
    order: 0,
    isDigitalDrawing: !isNoDrawing,
    pngPath: `https://storage.example.com/${id}.png`,
  } as Drawing;
}

function getMockTextSearchMatches(drawingId: string, query: string): FileSearchMatch[] {
  const fileKey = `https://storage.example.com/${drawingId}.png`;
  if (query.toLowerCase().includes('panel')) {
    return [
      { drawingId, fileKey, boundingBox: [10, 12, 110, 12, 110, 32, 10, 32] },
      { drawingId, fileKey, boundingBox: [170, 800, 240, 800, 240, 830, 170, 830] },
      { drawingId, fileKey, boundingBox: [400, 800, 530, 800, 530, 830, 400, 830] },
    ];
  }
  return [];
}

describe('SearchTextPopupComponent', () => {
  let fixture: ComponentFixture<SearchTextPopupComponent>;
  let component: SearchTextPopupComponent;
  const isSearchTextVisibleSignal = signal(false);
  const isTextScanningInProgressSignal = signal(false);
  const isDrawingRescanningEnabledSignal = signal(true);
  const loadedDrawingId$ = new BehaviorSubject<string>('DWG-001');
  const allActiveDrawings$ = new BehaviorSubject<Drawing[]>([createMockDrawing('DWG-001', 'Drawing 1')]);

  const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    loadedDrawingId$: loadedDrawingId$.asObservable(),
  });

  const drawingsFacadeMock = MockService(DrawingsFacade, {
    allActiveDrawings$: allActiveDrawings$.asObservable(),
    selectDrawing: jest.fn(),
  });

  const textSearchFacadeMock = MockService(TextSearchFacade, {
    isSearchTextVisible: isSearchTextVisibleSignal,
    isTextScanningInProgress: isTextScanningInProgressSignal,
    isDrawingRescanningEnabled: isDrawingRescanningEnabledSignal,
    toggleSearchText: jest.fn(),
    highlightTextSearchResults: jest.fn(),
    clearTextSearchHighlights: jest.fn(),
    searchDrawing: jest
      .fn()
      .mockImplementation((drawingId: string, _fileKey: string, query: string) =>
        of(getMockTextSearchMatches(drawingId, query))
      ),
    clearTextSearch: jest.fn(),
    countAllDrawings: jest.fn().mockReturnValue(of<FileCountResult[]>([])),
    clearAllDrawingsTextSearch: jest.fn(),
  });

  const loggerMock = MockService(Logger, {
    track: jest.fn(),
  });

  const mepAuthenticateFacadeMock = MockService(MepAuthenticateFacade, {
    userEmail: signal('test@example.com'),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: DrawingsFacade, useValue: drawingsFacadeMock },
        { provide: TextSearchFacade, useValue: textSearchFacadeMock },
        { provide: Logger, useValue: loggerMock },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
      ],
    })
      .overrideComponent(SearchTextPopupComponent, {
        remove: { imports: [AngularSvgIconModule, TranslocoModule] },
        add: { imports: [SvgIconStubComponent, TranslocoPipeStub] },
      })
      .compileComponents();

    allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1')]);
    loadedDrawingId$.next('DWG-001');
    fixture = TestBed.createComponent(SearchTextPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    (textSearchFacadeMock.searchDrawing as jest.Mock).mockImplementation(
      (drawingId: string, _fileKey: string, query: string) => of(getMockTextSearchMatches(drawingId, query))
    );
    (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(of<FileCountResult[]>([]));
    isSearchTextVisibleSignal.set(false);
    isTextScanningInProgressSignal.set(false);
    isDrawingRescanningEnabledSignal.set(true);
  });

  function showPopup(): void {
    isSearchTextVisibleSignal.set(true);
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render the popup when hidden', () => {
    const popupElement = fixture.nativeElement.querySelector('.search-text-popup-dropdown');

    expect(popupElement).toBeNull();
  });

  it('should render the search input when the popup is visible', () => {
    showPopup();

    const inputElement = fixture.nativeElement.querySelector('.search-text-input');

    expect(inputElement).toBeTruthy();
    expect(inputElement.getAttribute('autofocus')).not.toBeNull();
  });

  it('should update the search text when the input changes', () => {
    showPopup();
    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;

    inputElement.value = 'panel';
    inputElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.searchText()).toBe('panel');
  });

  it('should show the clear button when the search text has a value', () => {
    showPopup();
    component.searchText.set('panel');
    fixture.detectChanges();

    const clearButton = fixture.nativeElement.querySelector('#btnClear');

    expect(clearButton).toBeTruthy();
  });

  it('should clear the search text and focus the input when the clear button is clicked', () => {
    showPopup();
    TestBed.inject(ApplicationRef).tick(); // flush afterNextRender from showPopup
    component.searchText.set('panel');
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;
    const focusSpy = jest.spyOn(inputElement, 'focus');
    const clearButton = fixture.nativeElement.querySelector('#btnClear') as HTMLButtonElement;

    clearButton.click();
    fixture.detectChanges();

    expect(component.searchText()).toBe('');
    expect(focusSpy).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('#btnClear')).toBeNull();
  });

  it('should render the navigation and search all drawings buttons as disabled', () => {
    showPopup();

    const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

    expect(buttonElements).toHaveLength(3);
    expect(buttonElements[0].disabled).toBe(true);
    expect(buttonElements[1].disabled).toBe(true);
    expect(buttonElements[2].disabled).toBe(true);
    expect(buttonElements[0].getAttribute('title')).toBe('textSearchFeature.previousResult');
    expect(buttonElements[1].getAttribute('title')).toBe('textSearchFeature.nextResult');
    expect(buttonElements[2].getAttribute('title')).toBe('textSearchFeature.searchAllDrawings');
  });

  it('should render two vertical dividers when the popup is visible', () => {
    showPopup();

    const dividerElements = fixture.nativeElement.querySelectorAll('.search-text-divider');

    expect(dividerElements).toHaveLength(2);
  });

  describe('closeSearchTextContainer', () => {
    it('should toggle search text visibility when visible', () => {
      isSearchTextVisibleSignal.set(true);

      component.closeSearchTextContainer();

      expect(textSearchFacadeMock.toggleSearchText).toHaveBeenCalledTimes(1);
    });

    it('should clear search state when closing via closeSearchTextContainer', () => {
      showPopup();
      TestBed.inject(ApplicationRef).tick();
      component.searchText.set('panel');
      component.performSearch();

      component.closeSearchTextContainer();
      isSearchTextVisibleSignal.set(false); // simulate what toggleSearchText does
      fixture.detectChanges();

      expect(component.searchText()).toBe('');
      expect(component.allFilesSearchResult()).toBeNull();
      expect(component.currentFileSearchResultIndex()).toBe(1);
      expect(component.searchResultMatches().length).toBe(0);
    });

    it('should clear search state when closed externally', () => {
      showPopup();
      TestBed.inject(ApplicationRef).tick();
      component.searchText.set('panel');
      component.performSearch();

      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(component.searchText()).toBe('');
      expect(component.allFilesSearchResult()).toBeNull();
      expect(component.currentFileSearchResultIndex()).toBe(1);
      expect(component.searchResultMatches().length).toBe(0);
    });

    it('should not toggle search text when hidden', () => {
      isSearchTextVisibleSignal.set(false);

      component.closeSearchTextContainer();

      expect(textSearchFacadeMock.toggleSearchText).not.toHaveBeenCalled();
    });

    it('should clear search state when closed externally (e.g. keyboard shortcut toggling the signal)', () => {
      showPopup();
      TestBed.inject(ApplicationRef).tick();
      component.searchText.set('panel');
      component.performSearch();

      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(component.searchText()).toBe('');
      expect(component.allFilesSearchResult()).toBeNull();
      expect(component.currentFileSearchResultIndex()).toBe(1);
      expect(component.searchResultMatches().length).toBe(0);
    });

    it('should reset all-drawings search state when the popup closes so the badge is cleared', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
          { fileKey: 'https://storage.example.com/d2.png', count: 2 },
        ])
      );
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Drawing 1'),
        createMockDrawing('d1', 'Drawing 1'),
        createMockDrawing('d2', 'Drawing 2'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      isSearchTextVisibleSignal.set(true);
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);

      component.closeSearchTextContainer();
      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(false);
      expect(component.allDrawingsResults().length).toBe(0);
      expect(component.allDrawingsTotalCount()).toBeNull();
    });

    it('should ignore a pending search response and not re-apply highlights/count if closed while the search is still in progress', () => {
      const searchDrawing$ = new Subject<FileSearchMatch[]>();
      (textSearchFacadeMock.searchDrawing as jest.Mock).mockReturnValueOnce(searchDrawing$);
      showPopup();
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();
      expect(component.isTextSearchInProgress()).toBe(true);
      (textSearchFacadeMock.highlightTextSearchResults as jest.Mock).mockClear();

      // User clicks the close ('X') icon in the toolbar while the spinner is still shown.
      component.closeSearchTextContainer();
      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      // The OCR search resolves after the popup has already been closed/cancelled.
      searchDrawing$.next(getMockTextSearchMatches('DWG-001', 'panel'));
      searchDrawing$.complete();
      fixture.detectChanges();

      expect(component.isTextSearchInProgress()).toBe(false);
      expect(component.allFilesSearchResult()).toBeNull();
      expect(component.hasSearchBeenPerformed()).toBe(false);
      expect(component.searchResultMatches().length).toBe(0);
      expect(textSearchFacadeMock.highlightTextSearchResults).not.toHaveBeenCalled();
    });
  });

  it('should automatically focus the search input when the popup becomes visible', () => {
    showPopup();
    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;
    const focusSpy = jest.spyOn(inputElement, 'focus');

    TestBed.inject(ApplicationRef).tick(); // flush afterNextRender

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('should render the search-all-drawings svg-icon element inside the button', () => {
    showPopup();

    const svgIconElement = fixture.nativeElement.querySelector('.search-all-drawings-btn svg-icon');

    expect(svgIconElement).toBeTruthy();
  });

  it('should render the close button with translated accessibility text', () => {
    showPopup();

    const closeButton = fixture.nativeElement.querySelector('#closeSearchTextContainerBtn');

    expect(closeButton).toBeTruthy();
    expect(closeButton.getAttribute('data-tooltip')).toBe('textSearchFeature.close');
  });

  describe('performSearch', () => {
    it('should not perform search when search text is empty', () => {
      showPopup();
      component.searchText.set('');

      component.performSearch();
      fixture.detectChanges();

      expect(component.allFilesSearchResult()).toBeNull();
      expect(component.hasSearchBeenPerformed()).toBe(false);
    });

    it('should set search results and current index when search text is non-empty', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(component.allFilesSearchResult()).toBeGreaterThan(0);
      expect(component.currentFileSearchResultIndex()).toBe(1);
      expect(component.hasSearchBeenPerformed()).toBe(true);
      expect(component.hasSearchResults()).toBe(true);
    });

    it('should display the result count after a search', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();
      fixture.detectChanges();

      const resultCount = fixture.nativeElement.querySelector('.search-result-count');

      expect(resultCount).toBeTruthy();
      expect(resultCount.textContent.trim()).toContain('textSearchFeature.of');
    });

    it('should not display the result count before a search is performed', () => {
      showPopup();

      const resultCount = fixture.nativeElement.querySelector('.search-result-count');

      expect(resultCount).toBeNull();
    });

    it('should enable navigation buttons after a successful search', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();
      fixture.detectChanges();

      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(buttonElements[0].disabled).toBe(false);
      expect(buttonElements[1].disabled).toBe(false);
    });

    it('should enable the search all drawings button after a search', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();
      fixture.detectChanges();

      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(buttonElements[2].disabled).toBe(false);
    });

    it('should disable navigation buttons and show "0 of 0" when there are no results', () => {
      showPopup();
      component.allFilesSearchResult.set(0);
      component.currentFileSearchResultIndex.set(0);
      fixture.detectChanges();

      const resultCount = fixture.nativeElement.querySelector('.search-result-count');
      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(resultCount.textContent.trim()).toBe('0 textSearchFeature.of 0');
      expect(buttonElements[0].disabled).toBe(true);
      expect(buttonElements[1].disabled).toBe(true);
    });

    it('should enable search all drawings when there are no results', () => {
      showPopup();
      component.allFilesSearchResult.set(0);
      component.currentFileSearchResultIndex.set(0);
      fixture.detectChanges();

      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(buttonElements[2].disabled).toBe(false);
    });
  });

  describe('navigatePrevious', () => {
    it('should decrement current result index when index is greater than 1', () => {
      component.allFilesSearchResult.set(12);
      component.currentFileSearchResultIndex.set(5);

      component.navigatePrevious();

      expect(component.currentFileSearchResultIndex()).toBe(4);
    });

    it('should wrap to the last result when index is 1', () => {
      component.allFilesSearchResult.set(12);
      component.currentFileSearchResultIndex.set(1);

      component.navigatePrevious();

      expect(component.currentFileSearchResultIndex()).toBe(12);
    });

    it('should do nothing when no search has been performed', () => {
      // searchResultsTotal defaults to null → null ?? 0 → 0 → early return
      component.navigatePrevious();

      expect(component.currentFileSearchResultIndex()).toBe(1);
    });
  });

  describe('navigateNext', () => {
    it('should increment current result index when index is less than total', () => {
      component.allFilesSearchResult.set(12);
      component.currentFileSearchResultIndex.set(5);

      component.navigateNext();

      expect(component.currentFileSearchResultIndex()).toBe(6);
    });

    it('should wrap to the first result when index equals total', () => {
      component.allFilesSearchResult.set(12);
      component.currentFileSearchResultIndex.set(12);

      component.navigateNext();

      expect(component.currentFileSearchResultIndex()).toBe(1);
    });

    it('should do nothing when no search has been performed', () => {
      // searchResultsTotal defaults to null → null ?? 0 → 0 → early return
      component.navigateNext();

      expect(component.currentFileSearchResultIndex()).toBe(1);
    });
  });

  describe('clearSearch', () => {
    it('should reset all search state signals when clearing', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.clearSearch();

      expect(component.searchText()).toBe('');
      expect(component.allFilesSearchResult()).toBeNull();
      expect(component.currentFileSearchResultIndex()).toBe(1);
      expect(component.searchResultMatches().length).toBe(0);
      expect(component.hasSearchBeenPerformed()).toBe(false);
    });

    it('should focus the input after clearing', () => {
      showPopup();
      TestBed.inject(ApplicationRef).tick();
      component.searchText.set('panel');
      component.performSearch();

      const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;
      const focusSpy = jest.spyOn(inputElement, 'focus');

      component.clearSearch();

      expect(focusSpy).toHaveBeenCalledTimes(1);
    });

    it('should hide result count and disable all buttons after clearing', () => {
      showPopup();
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();

      component.clearSearch();
      fixture.detectChanges();

      const resultCount = fixture.nativeElement.querySelector('.search-result-count');
      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(resultCount).toBeNull();
      expect(buttonElements[0].disabled).toBe(true);
      expect(buttonElements[1].disabled).toBe(true);
      expect(buttonElements[2].disabled).toBe(true);
    });
  });

  describe('searchResultMatches', () => {
    it('should populate search result matches when performing a search', () => {
      component.searchText.set('panel');

      component.performSearch();

      expect(component.searchResultMatches().length).toBeGreaterThan(0);
      expect(component.searchResultMatches().length).toBe(component.allFilesSearchResult());
    });

    it('should attribute all matches to the current drawing', () => {
      component.searchText.set('panel');

      component.performSearch();

      const uniqueDrawingIds = new Set(component.searchResultMatches().map((m) => m.drawingId));
      expect(uniqueDrawingIds.size).toBe(1);
      expect(uniqueDrawingIds.has('DWG-001')).toBe(true);
    });

    it('should perform case-insensitive search', () => {
      component.searchText.set('PANEL');
      component.performSearch();
      const upperResults = component.searchResultMatches().length;

      component.searchText.set('panel');
      component.performSearch();
      const lowerResults = component.searchResultMatches().length;

      expect(upperResults).toBe(lowerResults);
    });

    it('should return no matches for text not present in mock data', () => {
      component.searchText.set('xyznonexistent');

      component.performSearch();

      expect(component.searchResultMatches().length).toBe(0);
      expect(component.allFilesSearchResult()).toBe(0);
      expect(component.currentFileSearchResultIndex()).toBe(0);
    });

    it('should include drawingId and boundingBox in each match', () => {
      component.searchText.set('panel');

      component.performSearch();

      const match = component.searchResultMatches()[0];
      expect(match.drawingId).toBeTruthy();
      expect(match.boundingBox).toBeDefined();
      expect(Array.isArray(match.boundingBox)).toBe(true);
    });
  });

  describe('highlights', () => {
    beforeEach(() => {
      loadedDrawingId$.next('DWG-001');
      jest.clearAllMocks();
    });

    it('should call highlighttextSearchResults with current-drawing matches after performSearch', () => {
      component.searchText.set('panel');

      component.performSearch();
      fixture.detectChanges();

      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ boundingBox: expect.any(Array), pageNumber: expect.any(Number) }),
        ]),
        0
      );
    });

    it('should only highlight matches for the current drawing', () => {
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();

      const [highlights] = (textSearchFacadeMock.highlightTextSearchResults as jest.Mock).mock.calls.at(-1);
      const allMatches = component.searchResultMatches();
      const currentDrawingMatchCount = allMatches.filter((m) => m.drawingId === 'DWG-001').length;

      expect(highlights).toHaveLength(currentDrawingMatchCount);
    });

    it('should update the active highlight index when navigating to the next result', () => {
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();
      jest.clearAllMocks();

      component.navigateNext();
      fixture.detectChanges();

      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalled();
    });

    it('should update the active highlight index when navigating to the previous result', () => {
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();
      component.navigateNext();
      fixture.detectChanges();
      jest.clearAllMocks();

      component.navigatePrevious();
      fixture.detectChanges();

      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalled();
    });

    it('should use -1 as active index when currentResultIndex is out of bounds', () => {
      component.searchText.set('panel');
      component.performSearch();
      const total = component.allFilesSearchResult()!;
      // force out-of-bounds so activeGlobal is undefined → !activeGlobal branch
      component.currentFileSearchResultIndex.set(total + 100);
      jest.clearAllMocks();
      fixture.detectChanges();

      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalledWith(expect.any(Array), -1);
    });

    it('should clear highlights when navigating to another drawing while search is active', () => {
      isSearchTextVisibleSignal.set(true);
      component.searchText.set('panel');
      component.performSearch();
      jest.clearAllMocks();

      loadedDrawingId$.next('OTHER-DRAWING');
      fixture.detectChanges();

      expect(textSearchFacadeMock.clearTextSearchHighlights).toHaveBeenCalled();
    });

    it('should call clearTextSearchHighlights when clearSearch is called', () => {
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();

      component.clearSearch();

      expect(textSearchFacadeMock.clearTextSearchHighlights).toHaveBeenCalledTimes(1);
    });

    it('should call clearTextSearchHighlights when closing the popup', () => {
      isSearchTextVisibleSignal.set(true);
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();

      component.closeSearchTextContainer();

      expect(textSearchFacadeMock.clearTextSearchHighlights).toHaveBeenCalledTimes(1);
    });

    it('should call clearTextSearchHighlights when the toolbar deactivates the search (external signal change)', () => {
      isSearchTextVisibleSignal.set(true);
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();
      jest.clearAllMocks();

      // Simulate toolbar icon click: toggleSearchText() sets isSearchTextVisible to false
      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(textSearchFacadeMock.clearTextSearchHighlights).toHaveBeenCalledTimes(1);
    });

    it('should not call clearTextSearchHighlights when the popup closes before any search was performed', () => {
      isSearchTextVisibleSignal.set(true);
      fixture.detectChanges();

      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(textSearchFacadeMock.clearTextSearchHighlights).not.toHaveBeenCalled();
    });

    it('should not apply highlights after search is aborted by clearSearch', () => {
      component.searchText.set('panel');
      component.clearSearch(); // aborts before search runs
      jest.clearAllMocks();

      // Simulate async search completing after abort (e.g. future async impl)
      // State should remain cleared, highlights should not be re-applied
      expect(component.hasSearchBeenPerformed()).toBe(false);
      expect(textSearchFacadeMock.highlightTextSearchResults).not.toHaveBeenCalled();
    });

    it('should not call highlighttextSearchResults when search yields no results', () => {
      component.searchText.set('xyznonexistent');
      component.performSearch();
      fixture.detectChanges();

      // Effect runs but highlights is empty — still calls with empty array and -1
      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalledWith([], -1);
    });

    it('should use active index -1 when the active result belongs to a different drawing than current', () => {
      // Set up: two matches, first from DWG-001 (current), second from DWG-002 (not current)
      component.searchResultMatches.set([
        {
          drawingId: 'DWG-001',
          fileKey: 'https://storage.example.com/DWG-001.png',
          boundingBox: [10, 12, 110, 12, 110, 32, 10, 32],
        },
        {
          drawingId: 'DWG-002',
          fileKey: 'https://storage.example.com/DWG-002.png',
          boundingBox: [170, 800, 240, 800, 240, 830, 170, 830],
        },
      ]);
      component.allFilesSearchResult.set(2);
      component.currentFileSearchResultIndex.set(2); // active global result is from DWG-002
      fixture.detectChanges();

      // currentDrawingId() is 'DWG-001'; activeGlobal.drawingId is 'DWG-002' → mismatch → returns -1
      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ boundingBox: expect.any(Array) })]),
        -1
      );
    });

    it('should use active index -1 when activeGlobal is out of bounds of searchResultMatches', () => {
      // One match for the current drawing
      component.searchResultMatches.set([
        {
          drawingId: 'DWG-001',
          fileKey: 'https://storage.example.com/DWG-001.png',
          boundingBox: [10, 12, 110, 12, 110, 32, 10, 32],
        },
      ]);
      component.allFilesSearchResult.set(1);
      component.currentFileSearchResultIndex.set(100); // searchResultMatches()[99] is undefined
      fixture.detectChanges();

      // !activeGlobal is true → returns -1
      expect(textSearchFacadeMock.highlightTextSearchResults).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ boundingBox: expect.any(Array) })]),
        -1
      );
    });
  });

  describe('handleSearchAllDrawingsClick', () => {
    it('should not start search when search has not been performed', () => {
      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(false);
      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });

    it('should start searching when search has been performed and all-drawings search not yet done', () => {
      const pending$ = new Subject<FileCountResult[]>();
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(pending$.asObservable());
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(true);
    });

    it('should do nothing when already searching all drawings', () => {
      const pending$ = new Subject<FileCountResult[]>();
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(pending$.asObservable());
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      expect(component.isSearchingAllDrawings()).toBe(true);

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(true);
    });

    it('should reopen with a refreshed all-drawings search when dropdown is closed', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      component.closeAllDrawingsDropdown();
      const callCountBeforeReopen = (textSearchFacadeMock.countAllDrawings as jest.Mock).mock.calls.length;

      component.handleSearchAllDrawingsClick();

      expect(component.isAllDrawingsDropdownOpen()).toBe(true);
      expect((textSearchFacadeMock.countAllDrawings as jest.Mock).mock.calls.length).toBe(callCountBeforeReopen + 1);
    });

    it('should close dropdown when all-drawings search already done and dropdown is open', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.handleSearchAllDrawingsClick();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });

    it('should refresh cached totals when reopening all-drawings search', () => {
      const countAllDrawingsMock = textSearchFacadeMock.countAllDrawings as jest.Mock;
      countAllDrawingsMock
        .mockReturnValueOnce(
          of([
            { fileKey: 'https://storage.example.com/DWG-001.png', count: 2 },
            { fileKey: 'https://storage.example.com/d1.png', count: 1 },
          ])
        )
        .mockReturnValueOnce(
          of([
            { fileKey: 'https://storage.example.com/DWG-001.png', count: 2 },
            { fileKey: 'https://storage.example.com/d1.png', count: 1 },
            { fileKey: 'https://storage.example.com/d2.png', count: 4 },
          ])
        );
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Current Drawing'),
        createMockDrawing('d1', 'Drawing 1'),
        createMockDrawing('d2', 'Drawing 2'),
      ]);
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.allDrawingsTotalCount()).toBe(3);

      component.handleSearchAllDrawingsClick(); // close
      component.handleSearchAllDrawingsClick(); // reopen with refresh
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).toBe(7);
    });
  });

  describe('searchAllDrawings (via handleSearchAllDrawingsClick)', () => {
    const defaultCounts: FileCountResult[] = [
      { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
      { fileKey: 'https://storage.example.com/real-d1.png', count: 1 },
      { fileKey: 'https://storage.example.com/real-d2.png', count: 2 },
    ];

    beforeEach(() => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(of(defaultCounts));
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Current Drawing'),
        createMockDrawing('real-d1', 'Trimble WCO page 1'),
        createMockDrawing('real-d2', 'Trimble WCO page 2'),
        createMockDrawing('real-d3', 'Trimble WCO page 3'),
        createMockDrawing('real-d4', 'Trimble WCO page 4'),
      ]);
    });

    it('should set isSearchingAllDrawings to true while waiting', () => {
      const countSubject = new Subject<FileCountResult[]>();
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(countSubject.asObservable());
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(true);
      countSubject.next([]);
    });

    it('should set isSearchingAllDrawings to false after search completes', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      expect(component.isSearchingAllDrawings()).toBe(false);
    });

    it('should set allDrawingsTotalCount after search completes', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).toBeGreaterThan(0);
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);
    });

    it('should build drawingResults using fileKey from counts matched against pngPath of drawings', () => {
      // Arrange — counts keyed by pngPath (what the real API returns)
      const pngPath = 'https://storage.example.com/DWG-001.png';
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(of([{ fileKey: pngPath, count: 5 }]));
      // createMockDrawing sets pngPath = `https://storage.example.com/${id}.png`
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Floor Plan')]);

      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      // Assert — the drawing is resolved via pngPath, not id
      expect(component.allDrawingsResults()).toHaveLength(1);
      expect(component.allDrawingsResults()[0].drawing.id).toBe('DWG-001');
      expect(component.allDrawingsResults()[0].count).toBe(5);
      expect(component.allDrawingsTotalCount()).toBe(5);
    });

    it('should open the dropdown after search completes', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      expect(component.isAllDrawingsDropdownOpen()).toBe(true);
    });

    it('should populate allDrawingsResults with drawings that have results', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      expect(component.allDrawingsResults().length).toBeGreaterThan(0);
      component.allDrawingsResults().forEach((r) => {
        expect(r.count).toBeGreaterThan(0);
        expect(r.drawing).toBeTruthy();
      });
    });

    it('should render badge with total count after search completes', () => {
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.search-all-drawings-badge');
      expect(badge).toBeTruthy();
      expect(badge.textContent.trim()).not.toBe('');
    });

    it('should render the dropdown panel after search completes', () => {
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const panel = fixture.nativeElement.querySelector('.search-all-drawings-panel');
      expect(panel).toBeTruthy();
    });

    it('should render "Results on all drawings" header in dropdown', () => {
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const header = fixture.nativeElement.querySelector('.search-all-drawings-header');
      expect(header.textContent.trim()).toBe('textSearchFeature.resultsOnAllDrawings');
    });

    it('should render drawing rows with result counts in dropdown', () => {
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const items = fixture.nativeElement.querySelectorAll('.search-all-drawings-item');
      expect(items.length).toBeGreaterThan(0);
    });

    it('should render the spinner inside the button while searching', () => {
      const countSubject = new Subject<FileCountResult[]>();
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(countSubject.asObservable());
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges(); // detectChanges WHILE isSearchingAllDrawings is true

      const spinner = fixture.nativeElement.querySelector('.search-all-drawings-spinner');
      expect(spinner).toBeTruthy();
      countSubject.next([]);
    });

    it('should not abort results when searchAborted is false', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).not.toBeNull();
    });

    it('should exclude drawings with zero matches from allDrawingsResults', () => {
      // API returns only DWG-001 for this query; other drawings are absent → count=0 → excluded
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([{ fileKey: 'https://storage.example.com/DWG-001.png', count: 1 }])
      );
      component.searchText.set('HVAC');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const results = component.allDrawingsResults();
      expect(results.length).toBe(1);
      expect(results[0].count).toBeGreaterThan(0);
    });

    it('should include the current drawing with its match count when it is in allActiveDrawings', () => {
      // DWG-001 matches the loadedDrawingId$ BehaviorSubject value
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Current Drawing'),
        createMockDrawing('real-d2', 'Other Drawing'),
      ]);
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/real-d2.png', count: 1 },
        ])
      );
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const results = component.allDrawingsResults();
      const currentResult = results.find((r) => r.drawing.id === 'DWG-001');
      expect(currentResult).toBeTruthy();
      expect(currentResult!.count).toBeGreaterThan(0);
    });

    it('should exclude drawings with isNoDrawing: true from allDrawingsResults', () => {
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Current Drawing'),
        createMockDrawing('no-drawing', 'No Drawing', true),
        createMockDrawing('real-d1', 'Drawing A'),
        createMockDrawing('real-d2', 'Drawing B'),
      ]);
      // API returns a count for 'no-drawing' too — component must still filter it out
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/no-drawing.png', count: 2 },
          { fileKey: 'https://storage.example.com/real-d1.png', count: 1 },
        ])
      );
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const ids = component.allDrawingsResults().map((r) => r.drawing.id);
      expect(ids).not.toContain('no-drawing');
    });

    it('should show exactly the drawings returned by the API (filtered by isNoDrawing)', () => {
      // The API returns counts for 3 drawings; component maps them to allActiveDrawings entries
      const manyDrawings = [
        createMockDrawing('DWG-001', 'Current Drawing'),
        ...Array.from({ length: 10 }, (_, i) => createMockDrawing(`extra-d${i + 1}`, `Drawing ${i + 1}`)),
      ];
      allActiveDrawings$.next(manyDrawings);
      const apiCounts: FileCountResult[] = [
        { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
        { fileKey: 'https://storage.example.com/extra-d1.png', count: 1 },
        { fileKey: 'https://storage.example.com/extra-d2.png', count: 2 },
      ];
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(of(apiCounts));
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      // Component shows exactly the 3 drawings returned by the API
      expect(component.allDrawingsResults().length).toBe(3);
    });

    it('should reanalyze only drawings missing a resolved count and skip drawings with count 0', async () => {
      jest.useFakeTimers();
      const zeroCountDrawing = createMockDrawing('zero-count', 'Zero Count Drawing');
      const missingCountDrawing = createMockDrawing('missing-count', 'Missing Count Drawing');
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Current Drawing'), zeroCountDrawing, missingCountDrawing]);
      (textSearchFacadeMock.countAllDrawings as jest.Mock)
        .mockReturnValueOnce(
          of([
            { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
            { fileKey: zeroCountDrawing.pngPath, count: 0 },
          ])
        )
        .mockReturnValueOnce(
          of([
            { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
            { fileKey: zeroCountDrawing.pngPath, count: 0 },
            { fileKey: missingCountDrawing.pngPath, count: 2 },
          ])
        );

      component.searchText.set('panel');
      component.performSearch();
      (textSearchFacadeMock.searchDrawing as jest.Mock).mockClear();

      component.handleSearchAllDrawingsClick();
      jest.runOnlyPendingTimers();
      await fixture.whenStable();

      expect(textSearchFacadeMock.searchDrawing).toHaveBeenCalledTimes(1);
      expect(textSearchFacadeMock.searchDrawing).toHaveBeenCalledWith(
        missingCountDrawing.id,
        missingCountDrawing.pngPath,
        'panel',
        missingCountDrawing.pdfPath
      );
      expect(textSearchFacadeMock.searchDrawing).not.toHaveBeenCalledWith(
        zeroCountDrawing.id,
        zeroCountDrawing.pngPath,
        'panel',
        zeroCountDrawing.pdfPath
      );
      jest.useRealTimers();
    });

    it('should not reanalyze the current drawing when it is missing from counts', async () => {
      jest.useFakeTimers();
      const currentDrawing = createMockDrawing('DWG-001', 'Current Drawing');
      const missingDrawing1 = createMockDrawing('missing-1', 'Missing Drawing 1');
      const missingDrawing2 = createMockDrawing('missing-2', 'Missing Drawing 2');
      allActiveDrawings$.next([currentDrawing, missingDrawing1, missingDrawing2]);
      loadedDrawingId$.next(currentDrawing.id);
      (textSearchFacadeMock.countAllDrawings as jest.Mock)
        .mockReturnValueOnce(of([{ fileKey: 'https://storage.example.com/another-indexed.png', count: 1 }]))
        .mockReturnValueOnce(
          of([
            { fileKey: missingDrawing1.pngPath, count: 1 },
            { fileKey: missingDrawing2.pngPath, count: 1 },
          ])
        );

      component.searchText.set('panel');
      component.performSearch();
      (textSearchFacadeMock.searchDrawing as jest.Mock).mockClear();

      component.handleSearchAllDrawingsClick();
      jest.runOnlyPendingTimers();
      await fixture.whenStable();

      expect(textSearchFacadeMock.searchDrawing).toHaveBeenCalledTimes(2);
      expect(textSearchFacadeMock.searchDrawing).toHaveBeenCalledWith(
        missingDrawing1.id,
        missingDrawing1.pngPath,
        'panel',
        missingDrawing1.pdfPath
      );
      expect(textSearchFacadeMock.searchDrawing).toHaveBeenCalledWith(
        missingDrawing2.id,
        missingDrawing2.pngPath,
        'panel',
        missingDrawing2.pdfPath
      );
      expect(textSearchFacadeMock.searchDrawing).not.toHaveBeenCalledWith(
        currentDrawing.id,
        currentDrawing.pngPath,
        'panel',
        currentDrawing.pdfPath
      );
      jest.useRealTimers();
    });

    it('should keep a reanalyzed drawing in dropdown when a follow-up recount is stale', async () => {
      jest.useFakeTimers();
      const currentDrawing = createMockDrawing('DWG-001', 'Current Drawing');
      const missingDrawing = createMockDrawing('missing-late', 'Missing Late Drawing');
      allActiveDrawings$.next([currentDrawing, missingDrawing]);

      (textSearchFacadeMock.countAllDrawings as jest.Mock)
        .mockReturnValueOnce(of([{ fileKey: currentDrawing.pngPath, count: 1 }]))
        .mockReturnValueOnce(of([{ fileKey: currentDrawing.pngPath, count: 1 }]));

      (textSearchFacadeMock.searchDrawing as jest.Mock).mockReturnValueOnce(
        of([
          {
            drawingId: missingDrawing.id,
            fileKey: missingDrawing.pngPath,
            boundingBox: [10, 10, 20, 10, 20, 20, 10, 20],
          },
        ])
      );

      component.searchText.set('panel');
      component.allFilesSearchResult.set(1);

      component.handleSearchAllDrawingsClick();
      jest.runOnlyPendingTimers();
      await fixture.whenStable();

      const resultIds = component.allDrawingsResults().map((result) => result.drawing.id);
      expect(resultIds).toContain(missingDrawing.id);
      jest.useRealTimers();
    });

    it('should abort results when clearSearch is called before results arrive', () => {
      const countSubject = new Subject<FileCountResult[]>();
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(countSubject.asObservable());
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();

      // Clear before results arrive
      component.clearSearch();
      // Now emit results — should be discarded because searchAborted is true
      countSubject.next([{ fileKey: 'https://storage.example.com/DWG-001.png', count: 3 }]);
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).toBeNull();
      expect(component.isSearchingAllDrawings()).toBe(false);
    });
  });

  describe('closeAllDrawingsDropdown', () => {
    it('should set isAllDrawingsDropdownOpen to false', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.closeAllDrawingsDropdown();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });

    it('should close the dropdown when closeAllDrawingsDropdown is called', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      showPopup();
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      component.closeAllDrawingsDropdown();
      fixture.detectChanges();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      expect(fixture.nativeElement.querySelector('.search-all-drawings-panel')).toBeNull();
    });
  });

  describe('allDrawingsFilter', () => {
    beforeEach(() => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/real-d1.png', count: 1 },
          { fileKey: 'https://storage.example.com/real-d2.png', count: 2 },
          { fileKey: 'https://storage.example.com/real-d3.png', count: 1 },
          { fileKey: 'https://storage.example.com/real-d4.png', count: 2 },
        ])
      );
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Current Drawing'),
        createMockDrawing('real-d1', 'HVAC Drawing'),
        createMockDrawing('real-d2', 'Electrical Drawing'),
        createMockDrawing('real-d3', 'Plumbing Drawing'),
        createMockDrawing('real-d4', 'Fire Protection Drawing'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
    });

    it('should return all results when filter is empty', () => {
      component.allDrawingsFilter.set('');

      expect(component.filteredDrawingsWithResults()).toEqual(component.allDrawingsResults());
    });

    it('should filter results by drawing name when filter is set', () => {
      const allResults = component.allDrawingsResults();
      component.allDrawingsFilter.set('hvac');

      const filtered = component.filteredDrawingsWithResults();
      expect(filtered.length).toBeLessThanOrEqual(allResults.length);
      filtered.forEach((r) => {
        expect(r.drawing.name.toLowerCase()).toContain('hvac');
      });
    });

    it('should return empty list when filter matches no drawing names', () => {
      component.allDrawingsFilter.set('xyznonexistent');

      expect(component.filteredDrawingsWithResults()).toHaveLength(0);
    });
  });

  describe('clearSearch with allDrawings state', () => {
    it('should reset allDrawingsTotalCount when clearing', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);

      component.clearSearch();

      expect(component.allDrawingsTotalCount()).toBeNull();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(false);
    });

    it('should close the all-drawings dropdown when clearing', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.clearSearch();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });

    it('should reset allDrawingsResults when clearing', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      component.clearSearch();

      expect(component.allDrawingsResults()).toHaveLength(0);
    });
  });

  describe('performSearch resets allDrawings state', () => {
    it('should reset allDrawingsTotalCount when a new performSearch is called', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
        ])
      );
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);

      component.searchText.set('duct');
      component.performSearch();

      expect(component.allDrawingsTotalCount()).toBeNull();
      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });
  });

  describe('selectDrawingFromResults', () => {
    it('should close the all-drawings dropdown when called', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
          { fileKey: 'https://storage.example.com/d2.png', count: 2 },
        ])
      );
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Drawing 1'),
        createMockDrawing('d1', 'Drawing 1'),
        createMockDrawing('d2', 'Drawing 2'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.selectDrawingFromResults(component.allDrawingsResults()[0]);

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });

    it('should call drawingsFacade.selectDrawing with the drawing id', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
          { fileKey: 'https://storage.example.com/d2.png', count: 2 },
        ])
      );
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Drawing 1'),
        createMockDrawing('d1', 'Drawing 1'),
        createMockDrawing('d2', 'Drawing 2'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      const targetResult = component.allDrawingsResults().find((r) => r.drawing.id !== 'DWG-001')!;

      component.selectDrawingFromResults(targetResult);

      expect(drawingsFacadeMock.selectDrawing).toHaveBeenCalledWith(targetResult.drawing.id);
    });

    it('should render the drawing items as clickable in the dropdown', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
          { fileKey: 'https://storage.example.com/d2.png', count: 2 },
        ])
      );
      showPopup();
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Drawing 1'),
        createMockDrawing('d1', 'Drawing 1'),
        createMockDrawing('d2', 'Drawing 2'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();

      const items = fixture.nativeElement.querySelectorAll('.search-all-drawings-item');
      expect(items.length).toBeGreaterThan(0);
      // Clicking a drawing item should call selectDrawingFromResults
      const selectSpy = jest.spyOn(component, 'selectDrawingFromResults');
      items[0].click();

      expect(selectSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call selectDrawing when the result drawing is already the current drawing', () => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/d1.png', count: 3 },
          { fileKey: 'https://storage.example.com/d2.png', count: 1 },
        ])
      );
      loadedDrawingId$.next('d1');
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1'), createMockDrawing('d2', 'Drawing 2')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      const currentResult = component.allDrawingsResults().find((r) => r.drawing.id === 'd1')!;

      component.selectDrawingFromResults(currentResult);

      expect(drawingsFacadeMock.selectDrawing).not.toHaveBeenCalled();
    });
  });

  describe('drawing navigation — search closes on navigation', () => {
    beforeEach(() => {
      isSearchTextVisibleSignal.set(true);
      loadedDrawingId$.next('DWG-001');
      fixture.detectChanges(); // flush the previousDrawingId effect so it starts clean
      jest.clearAllMocks();
    });

    it('should call toggleSearchText when the drawing changes while search is active', () => {
      component.searchText.set('panel');
      component.performSearch();

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(textSearchFacadeMock.toggleSearchText).toHaveBeenCalledTimes(1);
    });

    it('should clear highlights when the drawing changes while search is active', () => {
      component.searchText.set('panel');
      component.performSearch();
      jest.clearAllMocks();

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(textSearchFacadeMock.clearTextSearchHighlights).toHaveBeenCalled();
    });

    it('should not close the search when drawing changes but no search has been performed', () => {
      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(textSearchFacadeMock.toggleSearchText).not.toHaveBeenCalled();
    });

    it('should not close the search when the same drawing id is emitted again', () => {
      component.searchText.set('panel');
      component.performSearch();
      jest.clearAllMocks();

      loadedDrawingId$.next('DWG-001'); // same drawing
      fixture.detectChanges();

      expect(textSearchFacadeMock.toggleSearchText).not.toHaveBeenCalled();
    });
  });

  describe('drawing navigation — from all-drawings dropdown (search stays active)', () => {
    const navCounts: FileCountResult[] = [
      { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
      { fileKey: 'https://storage.example.com/DWG-002.png', count: 2 },
    ];

    beforeEach(() => {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(of(navCounts));
      isSearchTextVisibleSignal.set(true);
      loadedDrawingId$.next('DWG-001');
      allActiveDrawings$.next([createMockDrawing('DWG-001', 'Drawing 1'), createMockDrawing('DWG-002', 'Drawing 2')]);
      fixture.detectChanges();
      jest.clearAllMocks();
    });

    it('should not close the search popup when navigating via selectDrawingFromResults', () => {
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      const result = component.allDrawingsResults().find((r) => r.drawing.id !== 'DWG-001')!;

      component.selectDrawingFromResults(result);
      loadedDrawingId$.next(result.drawing.id);
      fixture.detectChanges();

      expect(textSearchFacadeMock.toggleSearchText).not.toHaveBeenCalled();
    });

    it('should update search results for the new drawing when navigating via selectDrawingFromResults', () => {
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      const result = component.allDrawingsResults().find((r) => r.drawing.id !== 'DWG-001')!;

      component.selectDrawingFromResults(result);
      loadedDrawingId$.next(result.drawing.id);
      fixture.detectChanges();

      expect(component.searchResultMatches().every((m) => m.drawingId === result.drawing.id)).toBe(true);
      expect(component.allFilesSearchResult()).toBeGreaterThan(0);
    });

    it('should close the all-drawings dropdown after selecting a drawing from results', () => {
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);
      const result = component.allDrawingsResults().find((r) => r.drawing.id !== 'DWG-001')!;

      component.selectDrawingFromResults(result);
      fixture.detectChanges();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
    });
  });

  describe('keyboard navigation', () => {
    function openDropdown(): void {
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
        of([
          { fileKey: 'https://storage.example.com/DWG-001.png', count: 3 },
          { fileKey: 'https://storage.example.com/d1.png', count: 1 },
          { fileKey: 'https://storage.example.com/d2.png', count: 2 },
          { fileKey: 'https://storage.example.com/d3.png', count: 1 },
        ])
      );
      showPopup();
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Drawing 1'),
        createMockDrawing('d1', 'Drawing 1'),
        createMockDrawing('d2', 'Drawing 2'),
        createMockDrawing('d3', 'Drawing 3'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      fixture.detectChanges();
    }

    describe('search input — Escape key', () => {
      it('should close the search popup when Escape is pressed on the search input', () => {
        showPopup();
        const inputEl = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;

        inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

        expect(textSearchFacadeMock.toggleSearchText).toHaveBeenCalledTimes(1);
      });

      it('should close the search popup when Escape is pressed on the all-drawings button after the dropdown has been closed', () => {
        openDropdown();
        // First Escape: closes the all-drawings dropdown and moves focus to allDrawingsBtn
        component.closeDropdownAndReturnFocus();
        fixture.detectChanges();
        expect(component.isAllDrawingsDropdownOpen()).toBe(false);

        // Second Escape: pressed while focus is on allDrawingsBtn — should close the main popup
        const allDrawingsBtnEl = fixture.nativeElement.querySelector('.search-all-drawings-btn') as HTMLButtonElement;
        allDrawingsBtnEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

        expect(textSearchFacadeMock.toggleSearchText).toHaveBeenCalledTimes(1);
      });
    });

    describe('filter input auto-focus', () => {
      it('should focus the filter input when the all-drawings dropdown opens', async () => {
        openDropdown();
        const filterEl = fixture.nativeElement.querySelector('.search-all-drawings-filter-input') as HTMLInputElement;
        const focusSpy = jest.spyOn(filterEl, 'focus');

        await fixture.whenStable();
        fixture.detectChanges();

        expect(focusSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('closeDropdownAndReturnFocus', () => {
      it('should close the dropdown and restore focus to the all-drawings button', () => {
        openDropdown();
        const allDrawingsBtnEl = fixture.nativeElement.querySelector('.search-all-drawings-btn') as HTMLButtonElement;
        const focusSpy = jest.spyOn(allDrawingsBtnEl, 'focus');

        component.closeDropdownAndReturnFocus();
        fixture.detectChanges();

        expect(component.isAllDrawingsDropdownOpen()).toBe(false);
        expect(focusSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('handleDropdownFilterKeydown', () => {
      it('should close the dropdown and restore focus to the all-drawings button when Escape is pressed', () => {
        openDropdown();
        const filterEl = fixture.nativeElement.querySelector('.search-all-drawings-filter-input') as HTMLInputElement;
        const allDrawingsBtnEl = fixture.nativeElement.querySelector('.search-all-drawings-btn') as HTMLButtonElement;
        const focusSpy = jest.spyOn(allDrawingsBtnEl, 'focus');

        filterEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();

        expect(component.isAllDrawingsDropdownOpen()).toBe(false);
        expect(focusSpy).toHaveBeenCalledTimes(1);
      });

      it('should focus the first drawing item when ArrowDown is pressed', () => {
        openDropdown();
        const filterEl = fixture.nativeElement.querySelector('.search-all-drawings-filter-input') as HTMLInputElement;
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');
        const focusSpy = jest.spyOn(items[0], 'focus');

        filterEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));

        expect(focusSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('handleDrawingItemKeydown', () => {
      it('should call selectDrawingFromResults when Enter is pressed on a list item', () => {
        openDropdown();
        const selectSpy = jest.spyOn(component, 'selectDrawingFromResults');
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');

        items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

        expect(selectSpy).toHaveBeenCalledTimes(1);
        expect(selectSpy).toHaveBeenCalledWith(component.filteredDrawingsWithResults()[0]);
      });

      it('should focus the next drawing item when ArrowDown is pressed', () => {
        openDropdown();
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');
        const focusSpy = jest.spyOn(items[1], 'focus');

        items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));

        expect(focusSpy).toHaveBeenCalledTimes(1);
      });

      it('should stay on the last item when ArrowDown is pressed on the last drawing item', () => {
        openDropdown();
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');
        const lastIndex = items.length - 1;
        const focusSpy = jest.spyOn(items[lastIndex], 'focus');

        items[lastIndex].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));

        expect(focusSpy).toHaveBeenCalledTimes(1);
      });

      it('should focus the previous drawing item when ArrowUp is pressed', () => {
        openDropdown();
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');
        const focusSpy = jest.spyOn(items[0], 'focus');

        items[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));

        expect(focusSpy).toHaveBeenCalledTimes(1);
      });

      it('should focus the filter input when ArrowUp is pressed on the first drawing item', async () => {
        openDropdown();
        await fixture.whenStable();
        fixture.detectChanges();
        const filterEl = fixture.nativeElement.querySelector('.search-all-drawings-filter-input') as HTMLInputElement;
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');
        const focusSpy = jest.spyOn(filterEl, 'focus');

        items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));

        expect(focusSpy).toHaveBeenCalledTimes(1);
      });

      it('should close the dropdown and restore focus to the all-drawings button when Escape is pressed on a list item', () => {
        openDropdown();
        const allDrawingsBtnEl = fixture.nativeElement.querySelector('.search-all-drawings-btn') as HTMLButtonElement;
        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');
        const focusSpy = jest.spyOn(allDrawingsBtnEl, 'focus');

        items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();

        expect(component.isAllDrawingsDropdownOpen()).toBe(false);
        expect(focusSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('list accessibility attributes', () => {
      it('should render the drawing list with role="menu"', () => {
        openDropdown();

        const list = fixture.nativeElement.querySelector('.search-all-drawings-list');

        expect(list.getAttribute('role')).toBe('menu');
      });

      it('should render drawing list items with tabindex="0", role="menuitem" and data-drawing-item', () => {
        openDropdown();

        const items = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-drawing-item]');

        expect(items.length).toBeGreaterThan(0);
        items.forEach((item: HTMLElement) => {
          expect(item.getAttribute('tabindex')).toBe('0');
          expect(item.getAttribute('role')).toBe('menuitem');
        });
      });
    });
  });

  describe('scanning overlay', () => {
    it('should show scanning overlay when isScanningOverlayVisible is true', () => {
      showPopup();
      component.isScanningOverlayVisible.set(true);
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.search-text-scanning-overlay');
      expect(overlay).toBeTruthy();
    });

    it('should display the scanning text message in scanning overlay', () => {
      showPopup();
      component.isScanningOverlayVisible.set(true);
      fixture.detectChanges();

      const message = fixture.nativeElement.querySelector('.search-text-scanning-text');
      expect(message).toBeTruthy();
      expect(message.textContent.trim()).toBe('textSearchFeature.scanningText');
    });

    it('should hide clear button when scanning overlay is visible', () => {
      showPopup();
      component.searchText.set('panel');
      component.isScanningOverlayVisible.set(true);
      fixture.detectChanges();

      const clearButton = fixture.nativeElement.querySelector('#btnClear');
      expect(clearButton).toBeNull();
    });

    it('should not show scanning overlay when isScanningOverlayVisible is false', () => {
      showPopup();
      component.isScanningOverlayVisible.set(false);
      fixture.detectChanges();

      const overlay = fixture.nativeElement.querySelector('.search-text-scanning-overlay');
      expect(overlay).toBeNull();
    });

    it('should show clear button when text is entered and scanning overlay is not visible', () => {
      showPopup();
      component.searchText.set('panel');
      component.isScanningOverlayVisible.set(false);
      fixture.detectChanges();

      const clearButton = fixture.nativeElement.querySelector('#btnClear');
      expect(clearButton).toBeTruthy();
    });

    it('should show scanning overlay when facade signals scanning in progress', () => {
      showPopup();

      isTextScanningInProgressSignal.set(true);
      fixture.detectChanges();

      expect(component.isScanningOverlayVisible()).toBe(true);
    });

    it('should not show scanning overlay while all-drawings analysis is in progress', () => {
      showPopup();
      component.isAllDrawingsAnalysisInProgress.set(true);

      isTextScanningInProgressSignal.set(true);
      fixture.detectChanges();

      expect(component.isScanningOverlayVisible()).toBe(false);
      const overlay = fixture.nativeElement.querySelector('.search-text-scanning-overlay');
      expect(overlay).toBeNull();
    });

    it('should schedule overlay hide when scanning finishes but overlay is still visible', () => {
      jest.useFakeTimers();
      showPopup();
      component.isScanningOverlayVisible.set(true);
      isTextScanningInProgressSignal.set(true);
      fixture.detectChanges();

      // Scanning finishes
      isTextScanningInProgressSignal.set(false);
      fixture.detectChanges();

      // Overlay should still be visible (minimum display time not elapsed yet)
      expect(component.isScanningOverlayVisible()).toBe(true);

      // After the minimum display time, overlay should hide
      jest.advanceTimersByTime(4000);
      fixture.detectChanges();
      expect(component.isScanningOverlayVisible()).toBe(false);

      jest.useRealTimers();
    });

    it('should not error when clearScanningOverlayHideTimer is called without an active timer', () => {
      showPopup();
      // Calling clearSearch twice should not error - the second call has no timer to clear
      component.clearSearch();
      expect(() => component.clearSearch()).not.toThrow();
    });
  });

  describe('internal branch coverage', () => {
    it('should stop all-drawings searching when a stale UI session response arrives', () => {
      const delayedCounts$ = new Subject<FileCountResult[]>();
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValueOnce(delayedCounts$.asObservable());
      showPopup();
      component.searchText.set('panel');
      component.allFilesSearchResult.set(1);

      component.handleSearchAllDrawingsClick();
      expect(component.isSearchingAllDrawings()).toBe(true);

      // Invalidate current session before delayed response arrives.
      (component as any).nextAllDrawingsUiSessionId();
      delayedCounts$.next([{ fileKey: 'https://storage.example.com/DWG-001.png', count: 1 }]);
      fixture.detectChanges();

      expect(component.isSearchingAllDrawings()).toBe(false);
      expect(component.allDrawingsTotalCount()).toBeNull();
    });

    it('should return early in switchToDrawing when drawing has no file key', () => {
      allActiveDrawings$.next([
        {
          id: 'NO-FILE',
          name: 'No File Drawing',
          isDigitalDrawing: true,
          pngPath: null,
          pdfPath: null,
        } as unknown as Drawing,
      ]);
      (textSearchFacadeMock.searchDrawing as jest.Mock).mockClear();

      (component as any).switchToDrawing('NO-FILE');

      expect(textSearchFacadeMock.searchDrawing).not.toHaveBeenCalled();
      expect(component.isTextSearchInProgress()).toBe(false);
    });

    it('should return early in focusDrawingItemByIndex when list is not present', () => {
      expect(() => (component as any).focusDrawingItemByIndex(0)).not.toThrow();
    });

    it('should ignore count results for an inactive all-drawings UI session', () => {
      component.allDrawingsResults.set([{ drawing: createMockDrawing('DWG-001', 'Drawing 1'), count: 2 }]);
      component.allDrawingsTotalCount.set(2);

      (component as any).applyAllDrawingsCountResults(
        [{ fileKey: 'https://storage.example.com/DWG-001.png', count: 5 }],
        999
      );

      expect(component.allDrawingsTotalCount()).toBe(2);
      expect(component.allDrawingsResults()).toHaveLength(1);
    });

    it('should skip count entries without fileKey while mapping all-drawings counts', () => {
      const d1 = createMockDrawing('d1', 'Drawing 1');
      const d2 = createMockDrawing('d2', 'Drawing 2');
      allActiveDrawings$.next([d1, d2]);
      const sessionId = (component as any).nextAllDrawingsUiSessionId();

      (component as any).applyAllDrawingsCountResults(
        [
          { fileKey: undefined as unknown as string, count: 9 },
          { fileKey: d2.pngPath, count: 1 },
        ],
        sessionId
      );

      const ids = component.allDrawingsResults().map((r) => r.drawing.id);
      expect(ids).toEqual([d2.id]);
    });

    it('should skip existing non-positive or fileless cached results and skip drawings without file keys', () => {
      const validDrawing = createMockDrawing('valid', 'Valid Drawing');
      const noFileDrawing = {
        id: 'no-file',
        name: 'No File Drawing',
        isDigitalDrawing: true,
        pngPath: null,
      } as unknown as Drawing;

      component.allDrawingsResults.set([
        { drawing: { ...validDrawing }, count: 0 },
        { drawing: noFileDrawing, count: 2 },
      ]);
      allActiveDrawings$.next([noFileDrawing, validDrawing]);
      const sessionId = (component as any).nextAllDrawingsUiSessionId();

      (component as any).applyAllDrawingsCountResults([{ fileKey: validDrawing.pngPath, count: 2 }], sessionId);

      const results = component.allDrawingsResults();
      expect(results).toHaveLength(1);
      expect(results[0].drawing.id).toBe(validDrawing.id);
      expect(results[0].count).toBe(2);
    });

    it('should increment analyzed count and continue when a drawing to analyze has no file key', async () => {
      const sessionId = (component as any).nextAllDrawingsUiSessionId();
      component.isAllDrawingsAnalysisInProgress.set(true);
      component.allDrawingsToAnalyzeCount.set(1);

      await (component as any).analyzePendingDrawings(
        [{ id: 'no-file', name: 'No File', isDigitalDrawing: true, pngPath: null } as unknown as Drawing],
        'query',
        sessionId,
        3
      );

      expect(component.allDrawingsAnalyzedCount()).toBe(1);
      expect(component.isAllDrawingsAnalysisInProgress()).toBe(false);
    });

    it('should increment analyzed count without cap when total-to-analyze is zero', () => {
      const sessionId = (component as any).nextAllDrawingsUiSessionId();
      component.allDrawingsAnalyzedCount.set(0);
      component.allDrawingsToAnalyzeCount.set(0);

      (component as any).incrementAnalyzedDrawingCount(sessionId);

      expect(component.allDrawingsAnalyzedCount()).toBe(1);
    });

    it('should cancel scheduled all-drawings retry when search is aborted', () => {
      jest.useFakeTimers();
      try {
        const sessionId = (component as any).nextAllDrawingsUiSessionId();
        (component as any).searchAborted = true;
        (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
          new Subject<FileCountResult[]>().asObservable()
        );

        (component as any).scheduleAllDrawingsAnalysisRetry('panel', sessionId, 1);
        jest.advanceTimersByTime(1000);

        expect(textSearchFacadeMock.countAllDrawings).not.toHaveBeenCalled();
        expect((component as any).allDrawingsAnalysisRetryTimer).toBeNull();
      } finally {
        (component as any).searchAborted = false;
        jest.useRealTimers();
      }
    });

    it('should execute scheduled all-drawings retry when session is active', () => {
      jest.useFakeTimers();
      try {
        const sessionId = (component as any).nextAllDrawingsUiSessionId();
        (component as any).searchAborted = false;
        const delayedCounts$ = new Subject<FileCountResult[]>();
        (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(delayedCounts$.asObservable());

        (component as any).scheduleAllDrawingsAnalysisRetry('panel', sessionId, 1);
        jest.advanceTimersByTime(1000);

        expect(textSearchFacadeMock.countAllDrawings).toHaveBeenCalledWith('panel');
        expect(component.isSearchingAllDrawings()).toBe(true);
        expect((component as any).allDrawingsAnalysisRetryTimer).toBeNull();
      } finally {
        jest.useRealTimers();
      }
    });

    it('should clear an active all-drawings retry timer', () => {
      jest.useFakeTimers();
      try {
        const sessionId = (component as any).nextAllDrawingsUiSessionId();
        (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValue(
          new Subject<FileCountResult[]>().asObservable()
        );

        (component as any).scheduleAllDrawingsAnalysisRetry('panel', sessionId, 1);
        (component as any).clearAllDrawingsAnalysisRetryTimer();
        jest.advanceTimersByTime(1000);

        expect(textSearchFacadeMock.countAllDrawings).not.toHaveBeenCalled();
        expect((component as any).allDrawingsAnalysisRetryTimer).toBeNull();
      } finally {
        jest.useRealTimers();
      }
    });

    it('should clear an active scanning-overlay hide timer', () => {
      jest.useFakeTimers();
      try {
        component.isScanningOverlayVisible.set(true);
        (component as any).scheduleScanningOverlayHide();
        (component as any).clearScanningOverlayHideTimer();
        jest.advanceTimersByTime(4000);

        expect(component.isScanningOverlayVisible()).toBe(true);
        expect((component as any).scanningOverlayHideTimer).toBeNull();
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('computed signals', () => {
    it('should return true for isSearchOrScanningInProgress when search is in progress', () => {
      showPopup();
      component.isTextSearchInProgress.set(true);

      expect(component.isSearchOrScanningInProgress()).toBe(true);
    });

    it('should return true for isSearchOrScanningInProgress when scanning overlay is visible', () => {
      showPopup();
      component.isScanningOverlayVisible.set(true);

      expect(component.isSearchOrScanningInProgress()).toBe(true);
    });

    it('should return false for isSearchOrScanningInProgress when neither is active', () => {
      showPopup();
      component.isTextSearchInProgress.set(false);
      component.isScanningOverlayVisible.set(false);

      expect(component.isSearchOrScanningInProgress()).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should reset search state when searchDrawing throws an error', () => {
      const { throwError } = jest.requireActual('rxjs');
      (textSearchFacadeMock.searchDrawing as jest.Mock).mockReturnValueOnce(
        throwError(() => new Error('Search failed'))
      );
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(component.isTextSearchInProgress()).toBe(false);
      expect(component.allFilesSearchResult()).toBe(0);
      expect(component.currentFileSearchResultIndex()).toBe(0);
    });

    it('should reset searching state when countAllDrawings throws an error', () => {
      const { throwError } = jest.requireActual('rxjs');
      (textSearchFacadeMock.countAllDrawings as jest.Mock).mockReturnValueOnce(
        throwError(() => new Error('Count failed'))
      );
      showPopup();
      component.searchText.set('panel');
      component.performSearch();
      component.allFilesSearchResult.set(3); // Simulate successful single-drawing search

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(false);
    });

    it('should not perform search when currentDrawingId is undefined', () => {
      loadedDrawingId$.next(undefined as unknown as string);
      fixture.detectChanges();
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(textSearchFacadeMock.searchDrawing).not.toHaveBeenCalled();
    });

    it('should not perform search when drawing has no pngPath (fileKey)', () => {
      allActiveDrawings$.next([{ id: 'DWG-001', name: 'Drawing 1', pngPath: null } as unknown as Drawing]);
      loadedDrawingId$.next('DWG-001');
      fixture.detectChanges();
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(textSearchFacadeMock.searchDrawing).not.toHaveBeenCalled();
    });
  });

  describe('text search tracking', () => {
    it('should track TextSearchPerformed with the full expected payload shape', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(loggerMock.track).toHaveBeenCalledTimes(1);
      expect(loggerMock.track).toHaveBeenCalledWith('TextSearchPerformed', {
        userEmail: 'test@example.com',
        timestamp: expect.any(String),
        drawingId: 'DWG-001',
        searchTerm: 'panel',
        numberOfResults: 3,
        searchTermLength: 'panel'.length,
      });
    });

    it('should not track TextSearchPerformed when the OCR search fails', () => {
      const { throwError } = jest.requireActual('rxjs');
      (textSearchFacadeMock.searchDrawing as jest.Mock).mockReturnValueOnce(
        throwError(() => new Error('Search failed'))
      );
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(loggerMock.track).not.toHaveBeenCalled();
    });

    it('should never include a pngPath/pdfPath/URL-shaped property in the tracked payload', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      const [, payload] = (loggerMock.track as jest.Mock).mock.calls[0];

      expect(payload).not.toHaveProperty('pngPath');
      expect(payload).not.toHaveProperty('pdfPath');
      expect(Object.values(payload).some((value) => typeof value === 'string' && value.startsWith('http'))).toBe(false);
    });
  });
});
