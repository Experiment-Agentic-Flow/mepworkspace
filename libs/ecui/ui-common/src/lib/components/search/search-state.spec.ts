import { SearchState } from "./search-state";

describe(SearchState.name, () => {
  let component: SearchState;

  beforeEach(() => {
    component = new SearchState();
  });

  it("should onToggleSearchClicked", () => {
    component.showSearch = false;
    component.onToggleSearchClicked();
    expect(component.showSearch).toBe(true);
  });

  it("should addToRecentText", () => {
    component.recentTexts = ["hello", "goodbye"];
    component.addToRecentText("goodbye");
    expect(component.recentTexts[0]).toBe("goodbye");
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
});