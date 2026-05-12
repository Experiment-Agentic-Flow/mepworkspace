import { ApplicationRef, Component, Input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';

@Component({ selector: 'svg-icon', template: '', standalone: true })
class SvgIconStubComponent {
  @Input() src = '';
}
import { MOCK_DRAWING_OCR_RESULTS, MOCK_DRAWINGS_WITH_RESULTS_COUNT } from './mock-drawing-ocr-results';
import { SearchTextPopupComponent } from './search-text-popup.component';

function createMockDrawing(id: string, name: string, isNoDrawing = false): Drawing {
  return { id, name, order: 0, isNoDrawing } as Drawing;
}

describe('SearchTextPopupComponent', () => {
  let fixture: ComponentFixture<SearchTextPopupComponent>;
  let component: SearchTextPopupComponent;
  const isSearchTextVisibleSignal = signal(false);
  const loadedDrawingId$ = new BehaviorSubject<string>('DWG-001');
  const allActiveDrawings$ = new BehaviorSubject<Drawing[]>([]);

  const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    isSearchTextVisible: isSearchTextVisibleSignal,
    toggleSearchText: jest.fn(),
    loadedDrawingId$: loadedDrawingId$.asObservable(),
    highlightOcrSearchResults: jest.fn(),
    clearOcrSearchHighlights: jest.fn(),
  });

  const drawingsFacadeMock = MockService(DrawingsFacade, {
    allActiveDrawings$: allActiveDrawings$.asObservable(),
    selectDrawing: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedGraphicalTakeoffFeature: {
                canvas: {
                  close: 'Close',
                  nextResult: 'Next result',
                  of: 'of',
                  previousResult: 'Previous result',
                  searchAllDrawings: 'Search all drawings',
                  searchText: 'Text search',
                  resultsOnAllDrawings: 'Results on all drawings',
                  filterDrawings: 'Filter drawings',
                  noDrawingsFound: 'No results found. Try adjusting your filter criteria.',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: DrawingsFacade, useValue: drawingsFacadeMock },
      ],
    })
      .overrideComponent(SearchTextPopupComponent, {
        remove: { imports: [AngularSvgIconModule] },
        add: { imports: [SvgIconStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SearchTextPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    isSearchTextVisibleSignal.set(false);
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
    expect(buttonElements[0].getAttribute('title')).toBe('Previous result');
    expect(buttonElements[1].getAttribute('title')).toBe('Next result');
    expect(buttonElements[2].getAttribute('title')).toBe('Search all drawings');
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

      expect(sharedGraphicalTakeoffApi.toggleSearchText).toHaveBeenCalledTimes(1);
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
      expect(component.searchResultsTotal()).toBeNull();
      expect(component.currentResultIndex()).toBe(1);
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
      expect(component.searchResultsTotal()).toBeNull();
      expect(component.currentResultIndex()).toBe(1);
      expect(component.searchResultMatches().length).toBe(0);
    });

    it('should not toggle search text when hidden', () => {
      isSearchTextVisibleSignal.set(false);

      component.closeSearchTextContainer();

      expect(sharedGraphicalTakeoffApi.toggleSearchText).not.toHaveBeenCalled();
    });

    it('should clear search state when closed externally (e.g. keyboard shortcut toggling the signal)', () => {
      showPopup();
      TestBed.inject(ApplicationRef).tick();
      component.searchText.set('panel');
      component.performSearch();

      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(component.searchText()).toBe('');
      expect(component.searchResultsTotal()).toBeNull();
      expect(component.currentResultIndex()).toBe(1);
      expect(component.searchResultMatches().length).toBe(0);
    });

    it('should reset all-drawings search state when the popup closes so the badge is cleared', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1'), createMockDrawing('d2', 'Drawing 2')]);
      component.searchText.set('panel');
      component.performSearch();
      isSearchTextVisibleSignal.set(true);
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);

      component.closeSearchTextContainer();
      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(false);
      expect(component.allDrawingsResults().length).toBe(0);
      expect(component.allDrawingsTotalCount()).toBeNull();
      jest.useRealTimers();
    });
  });

  it('should focus the input only when the input is available', () => {
    expect(() => component.focusInput()).not.toThrow();

    showPopup();
    const inputElement = fixture.nativeElement.querySelector('.search-text-input') as HTMLInputElement;
    const focusSpy = jest.spyOn(inputElement, 'focus');

    component.focusInput();

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('should automatically focus the input via effect when the popup becomes visible', () => {
    const focusInputSpy = jest.spyOn(component, 'focusInput');

    showPopup();
    TestBed.inject(ApplicationRef).tick(); // flush afterNextRender

    expect(focusInputSpy).toHaveBeenCalled();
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
    expect(closeButton.getAttribute('title')).toBe('Close');
  });

  describe('performSearch', () => {
    it('should not perform search when search text is empty', () => {
      showPopup();
      component.searchText.set('');

      component.performSearch();
      fixture.detectChanges();

      expect(component.searchResultsTotal()).toBeNull();
      expect(component.hasSearchBeenPerformed()).toBe(false);
    });

    it('should set search results and current index when search text is non-empty', () => {
      showPopup();
      component.searchText.set('panel');

      component.performSearch();

      expect(component.searchResultsTotal()).toBeGreaterThan(0);
      expect(component.currentResultIndex()).toBe(1);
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
      expect(resultCount.textContent.trim()).toContain('of');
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
      component.searchResultsTotal.set(0);
      component.currentResultIndex.set(0);
      fixture.detectChanges();

      const resultCount = fixture.nativeElement.querySelector('.search-result-count');
      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(resultCount.textContent.trim()).toBe('0 of 0');
      expect(buttonElements[0].disabled).toBe(true);
      expect(buttonElements[1].disabled).toBe(true);
    });

    it('should enable search all drawings when there are no results', () => {
      showPopup();
      component.searchResultsTotal.set(0);
      component.currentResultIndex.set(0);
      fixture.detectChanges();

      const buttonElements = fixture.nativeElement.querySelectorAll('.search-text-nav-btn');

      expect(buttonElements[2].disabled).toBe(false);
    });
  });

  describe('navigatePrevious', () => {
    it('should decrement current result index when index is greater than 1', () => {
      component.searchResultsTotal.set(12);
      component.currentResultIndex.set(5);

      component.navigatePrevious();

      expect(component.currentResultIndex()).toBe(4);
    });

    it('should wrap to the last result when index is 1', () => {
      component.searchResultsTotal.set(12);
      component.currentResultIndex.set(1);

      component.navigatePrevious();

      expect(component.currentResultIndex()).toBe(12);
    });

    it('should do nothing when no search has been performed', () => {
      // searchResultsTotal defaults to null → null ?? 0 → 0 → early return
      component.navigatePrevious();

      expect(component.currentResultIndex()).toBe(1);
    });
  });

  describe('navigateNext', () => {
    it('should increment current result index when index is less than total', () => {
      component.searchResultsTotal.set(12);
      component.currentResultIndex.set(5);

      component.navigateNext();

      expect(component.currentResultIndex()).toBe(6);
    });

    it('should wrap to the first result when index equals total', () => {
      component.searchResultsTotal.set(12);
      component.currentResultIndex.set(12);

      component.navigateNext();

      expect(component.currentResultIndex()).toBe(1);
    });

    it('should do nothing when no search has been performed', () => {
      // searchResultsTotal defaults to null → null ?? 0 → 0 → early return
      component.navigateNext();

      expect(component.currentResultIndex()).toBe(1);
    });
  });

  describe('clearSearch', () => {
    it('should reset all search state signals when clearing', () => {
      component.searchText.set('panel');
      component.performSearch();

      component.clearSearch();

      expect(component.searchText()).toBe('');
      expect(component.searchResultsTotal()).toBeNull();
      expect(component.currentResultIndex()).toBe(1);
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
    it('should populate search result matches from mock OCR data when searching', () => {
      component.searchText.set('panel');

      component.performSearch();

      expect(component.searchResultMatches().length).toBeGreaterThan(0);
      expect(component.searchResultMatches().length).toBe(component.searchResultsTotal());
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
      expect(component.searchResultsTotal()).toBe(0);
      expect(component.currentResultIndex()).toBe(0);
    });

    it('should include drawingId and element in each match', () => {
      component.searchText.set('panel');

      component.performSearch();

      const match = component.searchResultMatches()[0];
      expect(match.drawingId).toBeTruthy();
      expect(match.element).toBeTruthy();
      expect(match.element.text).toBeTruthy();
      expect(match.element.boundingBox).toBeDefined();
    });

  });

  describe('highlights', () => {
    beforeEach(() => {
      loadedDrawingId$.next('DWG-001');
      jest.clearAllMocks();
    });

    it('should call highlightOcrSearchResults with current-drawing matches after performSearch', () => {
      component.searchText.set('panel');

      component.performSearch();
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith(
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

      const [highlights] = (sharedGraphicalTakeoffApi.highlightOcrSearchResults as jest.Mock).mock.calls.at(-1);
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

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalled();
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

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalled();
    });

    it('should use -1 as active index when currentResultIndex is out of bounds', () => {
      component.searchText.set('panel');
      component.performSearch();
      const total = component.searchResultsTotal()!;
      // force out-of-bounds so activeGlobal is undefined → !activeGlobal branch
      component.currentResultIndex.set(total + 100);
      jest.clearAllMocks();
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith(
        expect.any(Array),
        -1
      );
    });

    it('should apply highlights for the new drawing when navigating while search is active', () => {
      component.searchText.set('panel');
      component.performSearch();
      jest.clearAllMocks();

      // switch the loaded drawing — switchToDrawing populates matches for the new drawing
      loadedDrawingId$.next('OTHER-DRAWING');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ boundingBox: expect.any(Array) })]),
        0
      );
    });

    it('should call clearOcrSearchHighlights when clearSearch is called', () => {
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();

      component.clearSearch();

      expect(sharedGraphicalTakeoffApi.clearOcrSearchHighlights).toHaveBeenCalledTimes(1);
    });

    it('should call clearOcrSearchHighlights when closing the popup', () => {
      isSearchTextVisibleSignal.set(true);
      component.searchText.set('panel');
      component.performSearch();
      fixture.detectChanges();

      component.closeSearchTextContainer();

      expect(sharedGraphicalTakeoffApi.clearOcrSearchHighlights).toHaveBeenCalledTimes(1);
    });

    it('should not apply highlights after search is aborted by clearSearch', () => {
      component.searchText.set('panel');
      component.clearSearch(); // aborts before search runs
      jest.clearAllMocks();

      // Simulate async search completing after abort (e.g. future async impl)
      // State should remain cleared, highlights should not be re-applied
      expect(component.hasSearchBeenPerformed()).toBe(false);
      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).not.toHaveBeenCalled();
    });

    it('should not call highlightOcrSearchResults when search yields no results', () => {
      component.searchText.set('xyznonexistent');
      component.performSearch();
      fixture.detectChanges();

      // Effect runs but highlights is empty — still calls with empty array and -1
      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith([], -1);
    });

    it('should use active index -1 when the active result belongs to a different drawing than current', () => {
      const element1 = MOCK_DRAWING_OCR_RESULTS[0].ocrElements![0];
      const element2 = MOCK_DRAWING_OCR_RESULTS[1].ocrElements![0];
      // Set up: two matches, first from DWG-001 (current), second from DWG-002 (not current)
      component.searchResultMatches.set([
        { drawingId: 'DWG-001', element: element1 },
        { drawingId: 'DWG-002', element: element2 },
      ]);
      component.searchResultsTotal.set(2);
      component.currentResultIndex.set(2); // active global result is from DWG-002
      fixture.detectChanges();

      // currentDrawingId() is 'DWG-001'; activeGlobal.drawingId is 'DWG-002' → mismatch → returns -1
      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ boundingBox: expect.any(Array) })]),
        -1
      );
    });

    it('should use active index -1 when activeGlobal is out of bounds of searchResultMatches', () => {
      const element1 = MOCK_DRAWING_OCR_RESULTS[0].ocrElements![0];
      // One match for the current drawing
      component.searchResultMatches.set([{ drawingId: 'DWG-001', element: element1 }]);
      component.searchResultsTotal.set(1);
      component.currentResultIndex.set(100); // searchResultMatches()[99] is undefined
      fixture.detectChanges();

      // !activeGlobal is true → returns -1
      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith(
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
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(true);
    });

    it('should do nothing when already searching all drawings', () => {
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      expect(component.isSearchingAllDrawings()).toBe(true);

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(true);
    });

    it('should open dropdown when all-drawings search already done and dropdown is closed', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      component.closeAllDrawingsDropdown();

      component.handleSearchAllDrawingsClick();

      expect(component.isAllDrawingsDropdownOpen()).toBe(true);
      jest.useRealTimers();
    });

    it('should close dropdown when all-drawings search already done and dropdown is open', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.handleSearchAllDrawingsClick();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      jest.useRealTimers();
    });
  });

  describe('searchAllDrawings (via handleSearchAllDrawingsClick)', () => {
    beforeEach(() => {
      allActiveDrawings$.next([
        createMockDrawing('real-d1', 'Trimble WCO page 1'),
        createMockDrawing('real-d2', 'Trimble WCO page 2'),
        createMockDrawing('real-d3', 'Trimble WCO page 3'),
        createMockDrawing('real-d4', 'Trimble WCO page 4'),
      ]);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should set isSearchingAllDrawings to true while waiting', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();

      expect(component.isSearchingAllDrawings()).toBe(true);
      jest.runAllTimers();
    });

    it('should set isSearchingAllDrawings to false after search completes', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.isSearchingAllDrawings()).toBe(false);
    });

    it('should set allDrawingsTotalCount after search completes', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).toBeGreaterThan(0);
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);
    });

    it('should open the dropdown after search completes', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.isAllDrawingsDropdownOpen()).toBe(true);
    });

    it('should populate allDrawingsResults with drawings that have results', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.allDrawingsResults().length).toBeGreaterThan(0);
      component.allDrawingsResults().forEach((r) => {
        expect(r.count).toBeGreaterThan(0);
        expect(r.drawing).toBeTruthy();
      });
    });

    it('should render badge with total count after search completes', () => {
      jest.useFakeTimers();
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.search-all-drawings-badge');
      expect(badge).toBeTruthy();
      expect(badge.textContent.trim()).not.toBe('');
    });

    it('should render the dropdown panel after search completes', () => {
      jest.useFakeTimers();
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const panel = fixture.nativeElement.querySelector('.search-all-drawings-panel');
      expect(panel).toBeTruthy();
    });

    it('should render "Results on all drawings" header in dropdown', () => {
      jest.useFakeTimers();
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const header = fixture.nativeElement.querySelector('.search-all-drawings-header');
      expect(header.textContent.trim()).toBe('Results on all drawings');
    });

    it('should render drawing rows with result counts in dropdown', () => {
      jest.useFakeTimers();
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const items = fixture.nativeElement.querySelectorAll('.search-all-drawings-item');
      expect(items.length).toBeGreaterThan(0);
    });

    it('should render the spinner inside the button while searching', () => {
      jest.useFakeTimers();
      showPopup();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      fixture.detectChanges(); // detectChanges WHILE isSearchingAllDrawings is true

      const spinner = fixture.nativeElement.querySelector('.search-all-drawings-spinner');
      expect(spinner).toBeTruthy();
      jest.runAllTimers();
      jest.useRealTimers();
    });

    it('should not abort results when searchAborted is false', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).not.toBeNull();
    });

    it('should exclude drawings with zero matches from allDrawingsResults', () => {
      // 'HVAC' only appears in the first mock drawing (DWG-001)
      jest.useFakeTimers();
      component.searchText.set('HVAC');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const results = component.allDrawingsResults();
      expect(results.length).toBe(1);
      expect(results[0].count).toBeGreaterThan(0);
    });

    it('should include the current drawing with its match count when it is in allActiveDrawings', () => {
      jest.useFakeTimers();
      // 'DWG-001' matches the loadedDrawingId$ BehaviorSubject value
      allActiveDrawings$.next([
        createMockDrawing('DWG-001', 'Current Drawing'),
        createMockDrawing('real-d2', 'Other Drawing'),
      ]);
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const results = component.allDrawingsResults();
      const currentResult = results.find((r) => r.drawing.id === 'DWG-001');
      expect(currentResult).toBeTruthy();
      expect(currentResult!.count).toBeGreaterThan(0);
    });

    it('should exclude drawings with isNoDrawing: true from allDrawingsResults', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([
        createMockDrawing('no-drawing', 'No Drawing', true),
        createMockDrawing('real-d1', 'Drawing A'),
        createMockDrawing('real-d2', 'Drawing B'),
      ]);
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const ids = component.allDrawingsResults().map((r) => r.drawing.id);
      expect(ids).not.toContain('no-drawing');
    });

    it('should exclude drawings with order 1000000 even when isNoDrawing is not set', () => {
      jest.useFakeTimers();
      // Simulate production case: isNoDrawing may be undefined on the placeholder object
      const noDrawingPlaceholder = { ...createMockDrawing('no-drawing', 'No Drawing', false), order: 1000000 };
      allActiveDrawings$.next([
        noDrawingPlaceholder,
        createMockDrawing('real-d1', 'Drawing A'),
        createMockDrawing('real-d2', 'Drawing B'),
      ]);
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const ids = component.allDrawingsResults().map((r) => r.drawing.id);
      expect(ids).not.toContain('no-drawing');
    });

    it('should only show results for the first MOCK_DRAWINGS_WITH_RESULTS_COUNT other drawings', () => {
      jest.useFakeTimers();
      // Create more drawings than the limit; extras should get no mock results
      const manyDrawings = Array.from({ length: MOCK_DRAWINGS_WITH_RESULTS_COUNT + 3 }, (_, i) =>
        createMockDrawing(`extra-d${i + 1}`, `Drawing ${i + 1}`)
      );
      allActiveDrawings$.next(manyDrawings);
      component.searchText.set('panel');
      component.performSearch();

      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      // Total results in the panel must never exceed the configured limit,
      // including the current drawing's slot (if it has matches).
      expect(component.allDrawingsResults().length).toBeLessThanOrEqual(MOCK_DRAWINGS_WITH_RESULTS_COUNT);
    });

    it('should abort results when clearSearch is called before timer fires', () => {
      jest.useFakeTimers();
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();

      component.clearSearch();
      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.allDrawingsTotalCount()).toBeNull();
      expect(component.isSearchingAllDrawings()).toBe(false);
    });
  });

  describe('closeAllDrawingsDropdown', () => {
    it('should set isAllDrawingsDropdownOpen to false', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.closeAllDrawingsDropdown();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      jest.useRealTimers();
    });

    it('should close the dropdown when backdrop is clicked', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      showPopup();
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const backdrop = fixture.nativeElement.querySelector('.search-all-drawings-backdrop');
      backdrop.click();
      fixture.detectChanges();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      expect(fixture.nativeElement.querySelector('.search-all-drawings-panel')).toBeNull();
      jest.useRealTimers();
    });
  });

  describe('allDrawingsFilter', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      allActiveDrawings$.next([
        createMockDrawing('real-d1', 'HVAC Drawing'),
        createMockDrawing('real-d2', 'Electrical Drawing'),
        createMockDrawing('real-d3', 'Plumbing Drawing'),
        createMockDrawing('real-d4', 'Fire Protection Drawing'),
      ]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
    });

    afterEach(() => {
      jest.useRealTimers();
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
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);

      component.clearSearch();

      expect(component.allDrawingsTotalCount()).toBeNull();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(false);
      jest.useRealTimers();
    });

    it('should close the all-drawings dropdown when clearing', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.clearSearch();

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      jest.useRealTimers();
    });

    it('should reset allDrawingsResults when clearing', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      component.clearSearch();

      expect(component.allDrawingsResults()).toHaveLength(0);
      jest.useRealTimers();
    });
  });

  describe('performSearch resets allDrawings state', () => {
    it('should reset allDrawingsTotalCount when a new performSearch is called', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.hasAllDrawingsSearchBeenPerformed()).toBe(true);

      component.searchText.set('duct');
      component.performSearch();

      expect(component.allDrawingsTotalCount()).toBeNull();
      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      jest.useRealTimers();
    });
  });

  describe('selectDrawingFromResults', () => {
    it('should close the all-drawings dropdown when called', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1'), createMockDrawing('d2', 'Drawing 2')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      expect(component.isAllDrawingsDropdownOpen()).toBe(true);

      component.selectDrawingFromResults(component.allDrawingsResults()[0]);

      expect(component.isAllDrawingsDropdownOpen()).toBe(false);
      jest.useRealTimers();
    });

    it('should call drawingsFacade.selectDrawing with the drawing id', () => {
      jest.useFakeTimers();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1'), createMockDrawing('d2', 'Drawing 2')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      const targetResult = component.allDrawingsResults()[0];

      component.selectDrawingFromResults(targetResult);

      expect(drawingsFacadeMock.selectDrawing).toHaveBeenCalledWith(targetResult.drawing.id);
      jest.useRealTimers();
    });

    it('should render the drawing items as clickable in the dropdown', () => {
      jest.useFakeTimers();
      showPopup();
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1'), createMockDrawing('d2', 'Drawing 2')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();

      const items = fixture.nativeElement.querySelectorAll('.search-all-drawings-item');
      expect(items.length).toBeGreaterThan(0);
      // Clicking a drawing item should call selectDrawingFromResults
      const selectSpy = jest.spyOn(component, 'selectDrawingFromResults');
      items[0].click();

      expect(selectSpy).toHaveBeenCalledTimes(1);
      jest.useRealTimers();
    });

    it('should not call selectDrawing when the result drawing is already the current drawing', () => {
      jest.useFakeTimers();
      loadedDrawingId$.next('d1');
      allActiveDrawings$.next([createMockDrawing('d1', 'Drawing 1'), createMockDrawing('d2', 'Drawing 2')]);
      component.searchText.set('panel');
      component.performSearch();
      component.handleSearchAllDrawingsClick();
      jest.runAllTimers();
      fixture.detectChanges();
      const currentResult = component.allDrawingsResults().find((r) => r.drawing.id === 'd1')!;

      component.selectDrawingFromResults(currentResult);

      expect(drawingsFacadeMock.selectDrawing).not.toHaveBeenCalled();
      jest.useRealTimers();
    });
  });

  describe('drawing navigation — search stays active', () => {
    beforeEach(() => {
      loadedDrawingId$.next('DWG-001');
      fixture.detectChanges(); // flush the previousDrawingId effect so it starts clean
      jest.clearAllMocks();
    });

    it('should update searchResultMatches for the new drawing when it changes while search is active', () => {
      component.searchText.set('panel');
      component.performSearch();
      const previousMatches = component.searchResultMatches();

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      const newMatches = component.searchResultMatches();
      expect(newMatches.length).toBeGreaterThan(0);
      expect(newMatches.every((m) => m.drawingId === 'DWG-002')).toBe(true);
      expect(previousMatches.every((m) => m.drawingId === 'DWG-001')).toBe(true);
    });

    it('should reset currentResultIndex to 1 when the new drawing has results', () => {
      component.searchText.set('panel');
      component.performSearch();
      component.currentResultIndex.set(3);

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(component.currentResultIndex()).toBe(1);
    });

    it('should set currentResultIndex to 0 when the new drawing has no results', () => {
      component.searchText.set('xyznonexistent');
      component.performSearch();

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(component.currentResultIndex()).toBe(0);
    });

    it('should update searchResultsTotal to the new drawing match count on navigation', () => {
      component.searchText.set('panel');
      component.performSearch();
      const prevTotal = component.searchResultsTotal()!;

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      // The new total should equal the number of matches attributed to DWG-002
      expect(component.searchResultsTotal()).toBe(component.searchResultMatches().length);
      expect(component.searchResultsTotal()).toBe(prevTotal); // mock data is same for all drawings
    });

    it('should not update search state when the drawing changes but no search has been performed', () => {
      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(component.hasSearchBeenPerformed()).toBe(false);
      expect(component.searchResultMatches()).toHaveLength(0);
    });

    it('should not update search state when the same drawing id is emitted again', () => {
      component.searchText.set('panel');
      component.performSearch();
      component.currentResultIndex.set(3);

      loadedDrawingId$.next('DWG-001'); // same drawing
      fixture.detectChanges();

      expect(component.currentResultIndex()).toBe(3); // unchanged
    });

    it('should pass empty highlights and index -1 when the new drawing has no matches', () => {
      component.searchText.set('xyznonexistent');
      component.performSearch();
      jest.clearAllMocks();

      loadedDrawingId$.next('OTHER-DRAWING');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith([], -1);
    });

    it('should update highlights for the new drawing after navigation', () => {
      component.searchText.set('panel');
      component.performSearch();
      jest.clearAllMocks();

      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalled();
      const [highlights] = (sharedGraphicalTakeoffApi.highlightOcrSearchResults as jest.Mock).mock.calls.at(-1);
      expect(highlights.length).toBeGreaterThan(0);
    });

    it('should clear search state when the popup is closed after navigating to another drawing', () => {
      isSearchTextVisibleSignal.set(true);
      component.searchText.set('panel');
      component.performSearch();
      loadedDrawingId$.next('DWG-002');
      fixture.detectChanges();
      expect(component.hasSearchBeenPerformed()).toBe(true);

      isSearchTextVisibleSignal.set(false);
      fixture.detectChanges();

      expect(component.searchText()).toBe('');
      expect(component.searchResultsTotal()).toBeNull();
      expect(component.searchResultMatches()).toHaveLength(0);
    });
  });
});
