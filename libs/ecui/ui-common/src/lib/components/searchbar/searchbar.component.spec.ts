import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { SearchbarComponent } from './searchbar.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe(SearchbarComponent.name, () => {
  let component: SearchbarComponent;
  let fixture: ComponentFixture<SearchbarComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SearchbarComponent, RouterTestingModule, UtilsCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
              defaultLang: 'en',
          }
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should show search when alwaysShowSearch is enabled', () => {
      component.showSearch = false;
      component.alwaysShowSearch = true;
      component.ngOnInit();
      expect(component.showSearch).toBe(true);
    });
  });

  describe('onToggleSearchClicked', () => {
    it('should toggle showSearch when called', () => {
      component.showSearch = false;
      component.onToggleSearchClicked();
      expect(component.showSearch).toBe(true);
    });
  });

  describe('addToRecentText', () => {
    it('should move an existing recent text to the front when it is added again', () => {
      let recentTexts = ["hello", "goodbye"];
      component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
      component.addToRecentText("goodbye");
      recentTexts = component.getRecentTextsFromSource();
      expect(recentTexts[0]).toBe("goodbye");
    });

    it('should prepend a new recent text when recent items are already loaded', () => {
      let recentTexts = ["hello", "goodbye"];
      component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
      component.addToRecentText("first");
      recentTexts = component.getRecentTextsFromSource();
      expect(recentTexts[0]).toBe("first");
    });
  });

  describe('onMatchCaseClicked', () => {
    it('should toggle matchCase when clicked', () => {
      component.matchCase = false;
      component.onMatchCaseClicked();
      expect(component.matchCase).toBeTruthy();
    });
  });

  describe('onMatchWholeWordClicked', () => {
    it('should toggle matchWholeWord when clicked', () => {
      component.matchWholeWord = false;
      component.onMatchWholeWordClicked();
      expect(component.matchWholeWord).toBeTruthy();
    });
  });

  describe('onSearchedTextChanged', () => {
    it('should update searchInputText when the searched text changes', () => {
      component.searchInputText = "";
      component.onSearchedTextChanged("hello");
      expect(component.searchInputText).toBe("hello");
    });
  });

  describe('onSearchGo', () => {
    it('should emit searchGoClicked when search is triggered', () => {
      const spy = jest.spyOn(component.searchGoClicked, 'emit');
      component.onSearchGo();
      expect(spy).toHaveBeenCalled();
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
