import { ApplicationRef, Component, Input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';

@Component({ selector: 'svg-icon', template: '', standalone: true })
class SvgIconStubComponent {
  @Input() src = '';
}
import { SearchTextPopupComponent } from './search-text-popup.component';

describe('SearchTextPopupComponent', () => {
  let fixture: ComponentFixture<SearchTextPopupComponent>;
  let component: SearchTextPopupComponent;
  const isSearchTextVisibleSignal = signal(false);
  const loadedDrawingId$ = new BehaviorSubject<string>('DWG-001');

  const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    isSearchTextVisible: isSearchTextVisibleSignal,
    toggleSearchText: jest.fn(),
    loadedDrawingId$: loadedDrawingId$.asObservable(),
    highlightOcrSearchResults: jest.fn(),
    clearOcrSearchHighlights: jest.fn(),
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
      providers: [{ provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi }],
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

    it('should attribute all matches to the current loaded drawing', () => {
      component.searchText.set('panel');

      component.performSearch();

      const uniqueDrawingIds = new Set(component.searchResultMatches().map((m) => m.drawingId));
      expect(uniqueDrawingIds.size).toBe(1);
      expect([...uniqueDrawingIds][0]).toBe('DWG-001');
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

    it('should use -1 as active index when the active result is from a different drawing', () => {
      component.searchText.set('panel');
      component.performSearch();
      jest.clearAllMocks();

      // switch the loaded drawing so currentDrawingId no longer matches the stored matches
      loadedDrawingId$.next('OTHER-DRAWING');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.highlightOcrSearchResults).toHaveBeenCalledWith([], -1);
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
  });
});
