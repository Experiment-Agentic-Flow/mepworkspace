import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { SearchbarComponent } from './searchbar.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe(SearchbarComponent.name, () => {
  let component: SearchbarComponent;
  let fixture: ComponentFixture<SearchbarComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        SearchbarComponent,
        RouterTestingModule,
        UtilsCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('search visibility', () => {
    it('should show search when alwaysShowSearch is enabled', () => {
      component.showSearch = false;
      component.alwaysShowSearch = true;
      component.ngOnInit();
      expect(component.showSearch).toBe(true);
    });

    it('should load recentSearchSource from recentTexts when initialized', () => {
      component.recentTexts = ['hello', 'world'];
      component.ngOnInit();
      expect(component.getRecentTextsFromSource()).toEqual(['hello', 'world']);
    });
  });

  describe('onToggleSearchClicked', () => {
    it('should toggle showSearch from false to true when called', () => {
      component.showSearch = false;
      component.onToggleSearchClicked();
      expect(component.showSearch).toBe(true);
    });

    it('should toggle showSearch from true to false when called', () => {
      component.showSearch = true;
      component.onToggleSearchClicked();
      expect(component.showSearch).toBe(false);
    });

    it('should emit searchClearClicked when search is hidden', () => {
      const spy = jest.spyOn(component.searchClearClicked, 'emit');
      component.showSearch = true;
      component.onToggleSearchClicked();
      expect(spy).toHaveBeenCalled();
    });

    it('should emit searchSettingsChanged with updated showSearch value when toggled', () => {
      const spy = jest.spyOn(component.searchSettingsChanged, 'emit');
      component.showSearch = false;
      component.onToggleSearchClicked();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ property: 'showSearch', value: true }));
    });
  });

  describe('addToRecentText', () => {
    it('should move an existing recent text to the front when it is added again', () => {
      let recentTexts = ['hello', 'goodbye'];
      component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
      component.addToRecentText('goodbye');
      recentTexts = component.getRecentTextsFromSource();
      expect(recentTexts[0]).toBe('goodbye');
      expect(recentTexts).toHaveLength(2);
    });

    it('should prepend a new recent text when recent items are already loaded', () => {
      let recentTexts = ['hello', 'goodbye'];
      component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
      component.addToRecentText('first');
      recentTexts = component.getRecentTextsFromSource();
      expect(recentTexts[0]).toBe('first');
      expect(recentTexts).toHaveLength(3);
    });

    it('should not change the list when the same text is already at the front', () => {
      const recentTexts = ['hello', 'goodbye'];
      component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
      component.addToRecentText('hello');
      expect(component.getRecentTextsFromSource()).toEqual(['hello', 'goodbye']);
    });
  });

  describe('onMatchCaseClicked', () => {
    it('should toggle matchCase to true when it was false', () => {
      component.matchCase = false;
      component.onMatchCaseClicked();
      expect(component.matchCase).toBe(true);
    });

    it('should toggle matchCase to false when it was true', () => {
      component.matchCase = true;
      component.onMatchCaseClicked();
      expect(component.matchCase).toBe(false);
    });

    it('should emit searchSettingsChanged with updated matchCase value when clicked', () => {
      const spy = jest.spyOn(component.searchSettingsChanged, 'emit');
      component.matchCase = false;
      component.onMatchCaseClicked();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ property: 'matchCase', value: true }));
    });
  });

  describe('onMatchWholeWordClicked', () => {
    it('should toggle matchWholeWord to true when it was false', () => {
      component.matchWholeWord = false;
      component.onMatchWholeWordClicked();
      expect(component.matchWholeWord).toBe(true);
    });

    it('should toggle matchWholeWord to false when it was true', () => {
      component.matchWholeWord = true;
      component.onMatchWholeWordClicked();
      expect(component.matchWholeWord).toBe(false);
    });

    it('should emit searchSettingsChanged with updated matchWholeWord value when clicked', () => {
      const spy = jest.spyOn(component.searchSettingsChanged, 'emit');
      component.matchWholeWord = false;
      component.onMatchWholeWordClicked();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ property: 'matchWholeWord', value: true }));
    });
  });

  describe('onSearchedTextChanged', () => {
    it('should update searchInputText when the searched text changes', () => {
      component.searchInputText = '';
      component.onSearchedTextChanged('hello');
      expect(component.searchInputText).toBe('hello');
    });

    it('should emit searchSettingsChanged with recentTexts when the search text changes', () => {
      const spy = jest.spyOn(component.searchSettingsChanged, 'emit');
      component.searchInputText = '';
      component.onSearchedTextChanged('hello');
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ property: 'recentTexts', value: expect.arrayContaining(['hello']) })
      );
    });

    it('should not emit searchSettingsChanged when the search text is unchanged', () => {
      component.searchInputText = 'hello';
      const spy = jest.spyOn(component.searchSettingsChanged, 'emit');
      component.onSearchedTextChanged('hello');
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onSearchGo', () => {
    it('should emit searchGoClicked with current search state when search is triggered', () => {
      const spy = jest.spyOn(component.searchGoClicked, 'emit');
      component.searchInputText = 'query';
      component.matchCase = true;
      component.matchWholeWord = false;
      component.onSearchGo();
      expect(spy).toHaveBeenCalledWith({ searchText: 'query', matchCase: true, matchWholeWord: false });
    });
  });

  describe('onSearchClear', () => {
    it('should emit searchClearClicked when search is cleared', () => {
      const spy = jest.spyOn(component.searchClearClicked, 'emit');
      component.onSearchClear();
      expect(spy).toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
