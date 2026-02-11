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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should ngOnInit", () => {
    component.showSearch = false;
    component.alwaysShowSearch = true;
    component.ngOnInit();
    expect(component.showSearch).toBe(true);
  });

  it("should onToggleSearchClicked", () => {
    component.showSearch = false;
    component.onToggleSearchClicked();
    expect(component.showSearch).toBe(true);
  });

  it("should addToRecentText", () => {
    let recentTexts = ["hello", "goodbye"];
    component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
    component.addToRecentText("goodbye");
    recentTexts = component.getRecentTextsFromSource();
    expect(recentTexts[0]).toBe("goodbye");
  });

  it("should loadRecentSearchSource", () => {
    let recentTexts = ["hello", "goodbye"];
    component.recentSearchSource = component.loadRecentSearchSource(recentTexts);
    component.addToRecentText("first");
    recentTexts = component.getRecentTextsFromSource();
    expect(recentTexts[0]).toBe("first");
  });

  it("should onMatchCaseClicked", () => {
    component.matchCase = false;
    component.onMatchCaseClicked();
    expect(component.matchCase).toBeTruthy();
  });

  it("should onMatchWholeWordClick", () => {
    component.matchWholeWord = false;
    component.onMatchWholeWordClicked();
    expect(component.matchWholeWord).toBeTruthy();
  });

  it("should onSearchedTextChanged", () => {
    component.searchInputText = "";
    component.onSearchedTextChanged("hello");
    expect(component.searchInputText).toBe("hello");
  });

  it("should onSearchGo", () => {
    const spy = jest.spyOn(component.searchGoClicked, 'emit');
    component.onSearchGo();
    expect(spy).toHaveBeenCalled();
  });

  it("should onSearchClear", () => {
    const spy = jest.spyOn(component.searchClearClicked, 'emit');
    component.onSearchClear();
    expect(spy).toHaveBeenCalled();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
