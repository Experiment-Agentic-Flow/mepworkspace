import { SearchState } from "./search-state";

describe(SearchState.name, () => {
  let component: SearchState;

  beforeEach(() => {
    component = new SearchState();
  });

  describe('onToggleSearchClicked', () => {
    it('should toggle showSearch when onToggleSearchClicked is called', () => {
      component.showSearch = false;
      component.onToggleSearchClicked();
      expect(component.showSearch).toBe(true);
    });
  });

  describe('addToRecentText', () => {
    it('should move existing recent text to top when adding duplicate', () => {
      component.recentTexts = ["hello", "goodbye"];
      component.addToRecentText("goodbye");
      expect(component.recentTexts[0]).toBe("goodbye");
    });
  });

  describe('onMatchCaseClicked', () => {
    it('should toggle matchCase when onMatchCaseClicked is called', () => {
      component.matchCase = false;
      component.onMatchCaseClicked();
      expect(component.matchCase).toBeTruthy();
    });
  });

  describe('onMatchWholeWordClicked', () => {
    it('should toggle matchWholeWord when onMatchWholeWordClicked is called', () => {
      component.matchWholeWord = false;
      component.onMatchWholeWordClicked();
      expect(component.matchWholeWord).toBeTruthy();
    });
  });

  describe('onSearchedTextChanged', () => {
    it('should update searchInputText when onSearchedTextChanged is called', () => {
      component.searchInputText = "";
      component.onSearchedTextChanged("hello");
      expect(component.searchInputText).toBe("hello");
    });
  });
});