import { SearchState } from './search-state';

describe(SearchState.name, () => {
  let subject: SearchState;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new SearchState();
  });

  describe('toggling search visibility', () => {
    it('should set showSearch to true and emit showSearch key when toggled while false', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.showSearch = false;
      subject.onToggleSearchClicked();
      expect(subject.showSearch).toBe(true);
      expect(emitted).toEqual(['showSearch']);
    });

    it('should set showSearch to false and emit showSearch key when toggled while true', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.showSearch = true;
      subject.onToggleSearchClicked();
      expect(subject.showSearch).toBe(false);
      expect(emitted).toEqual(['showSearch']);
    });
  });

  describe('managing recent search texts', () => {
    it('should move existing text to top and preserve others when adding duplicate', () => {
      subject.recentTexts = ['hello', 'goodbye'];
      subject.addToRecentText('goodbye');
      expect(subject.recentTexts).toEqual(['goodbye', 'hello']);
      expect(subject.recentSearchSource).toEqual([
        { id: 'goodbye', name: 'goodbye' },
        { id: 'hello', name: 'hello' },
      ]);
    });

    it('should add new text to the front when text does not already exist', () => {
      subject.recentTexts = ['hello'];
      subject.addToRecentText('world');
      expect(subject.recentTexts).toEqual(['world', 'hello']);
      expect(subject.recentSearchSource).toEqual([
        { id: 'world', name: 'world' },
        { id: 'hello', name: 'hello' },
      ]);
    });

    it('should not change order when text is already at the top', () => {
      subject.recentTexts = ['hello', 'goodbye'];
      subject.addToRecentText('hello');
      expect(subject.recentTexts).toEqual(['hello', 'goodbye']);
    });

    it('should not exceed maxNumberOfRecentSearchTexts and drop oldest entries when adding new text', () => {
      subject.maxNumberOfRecentSearchTexts = 3;
      subject.recentTexts = ['a', 'b', 'c'];
      subject.addToRecentText('d');
      expect(subject.recentTexts).toHaveLength(3);
      expect(subject.recentTexts).toEqual(['d', 'a', 'b']);
    });
  });

  describe('toggling match case', () => {
    it('should set matchCase to true and emit matchCase key when toggled while false', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.matchCase = false;
      subject.onMatchCaseClicked();
      expect(subject.matchCase).toBe(true);
      expect(emitted).toEqual(['matchCase']);
    });

    it('should set matchCase to false and emit matchCase key when toggled while true', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.matchCase = true;
      subject.onMatchCaseClicked();
      expect(subject.matchCase).toBe(false);
      expect(emitted).toEqual(['matchCase']);
    });
  });

  describe('toggling match whole word', () => {
    it('should set matchWholeWord to true and emit matchWholeWord key when toggled while false', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.matchWholeWord = false;
      subject.onMatchWholeWordClicked();
      expect(subject.matchWholeWord).toBe(true);
      expect(emitted).toEqual(['matchWholeWord']);
    });

    it('should set matchWholeWord to false and emit matchWholeWord key when toggled while true', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.matchWholeWord = true;
      subject.onMatchWholeWordClicked();
      expect(subject.matchWholeWord).toBe(false);
      expect(emitted).toEqual(['matchWholeWord']);
    });
  });

  describe('search text changes', () => {
    it('should update searchInputText and emit searchInputText key when text changes', () => {
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.searchInputText = '';
      subject.onSearchedTextChanged('hello');
      expect(subject.searchInputText).toBe('hello');
      expect(emitted).toEqual(['searchInputText']);
    });

    it('should not emit on notifyStateChanged and preserve value when text is unchanged', () => {
      subject.searchInputText = 'hello';
      const emitted: string[] = [];
      subject.notifyStateChanged.subscribe((key) => emitted.push(key));
      subject.onSearchedTextChanged('hello');
      expect(emitted).toHaveLength(0);
      expect(subject.searchInputText).toBe('hello');
    });
  });
});
