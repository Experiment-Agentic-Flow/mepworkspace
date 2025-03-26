export class SearchState {
  public searchInputText= "";
  public maxNumberOfRecentSearchTexts = 20;
  public showSearch = false;
  public matchCase = false;
  public matchWholeWord = false;
  public recentSearchSource: { id: string; name: string }[] = [];
  
  public notifyStateChanged = (property?: string) => {
    // replace this if you want to be notified (e.g if you weant to save setting)
  }

  public set recentTexts(value: string[]) { 
    this.recentSearchSource = this.loadRecentSearchSource(value);
  }

  public get recentTexts(): string[] { 
    return this.recentSearchSource.map(entry => entry.name);
  }

  private loadRecentSearchSource(recentSearchTexts: string[]) {
    const recentSearchSource: { id: string; name: string }[] = [];
    if (recentSearchTexts) {
      recentSearchTexts.forEach((text) => {
        if (recentSearchSource.length < this.maxNumberOfRecentSearchTexts) {
          recentSearchSource.push({ id: text, name: text });
        }
      });
    }

    return recentSearchSource;
  }

  public addToRecentText(searchText: string) {
    if (this.recentSearchSource.length === 0 || this.recentSearchSource[0].name !== searchText) {
      const recentSearchSource: { id: string; name: string }[] = [{ id: searchText, name: searchText }]; // the id and name are both the same: the search text
      this.recentSearchSource.forEach((entry) => {
        if (entry.name !== searchText && recentSearchSource.length < this.maxNumberOfRecentSearchTexts) {
          recentSearchSource.push(entry);
        }
      });

      this.recentSearchSource = recentSearchSource;
    }
  }

  public onSearchedTextChanged(event: string) {
    const changed = this.searchInputText !== event;
    this.searchInputText = event;
    if (changed) {
      this.notifyStateChanged("searchInputText");
    }
  }

  public onToggleSearchClicked(): void { 
    this.showSearch = ! this.showSearch;
    this.notifyStateChanged("showSearch");
  }

  public onMatchCaseClicked(): void { 
    this.matchCase = ! this.matchCase;
    this.notifyStateChanged("matchCase");
  }

  public onMatchWholeWordClicked(): void { 
    this.matchWholeWord = ! this.matchWholeWord;
    this.notifyStateChanged("matchWholeWord");
  }
}
