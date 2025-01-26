export class SearchState {
  public searchInputText= "";
  public maxNumberOfRecentSearchTexts = 20;
  
  public set recentTexts(value: string[]) { 
    this.recentSearchSource = this.loadRecentSearchSource(value);
  }
  public get recentTexts(): string[] { 
    return this.recentSearchSource.map(entry => entry.name);
  }

  public showSearch = false;
  public matchCase = false;
  public matchWholeWord = false;
  public recentSearchSource: { id: string; name: string }[] = [];

  private loadRecentSearchSource(recentSearchTexts: string[]) {
    const recentSearchSource: { id: string; name: string }[] = [];
    if (recentSearchTexts) {
      recentSearchTexts.forEach((text) => {
        if (recentSearchSource.length < this.maxNumberOfRecentSearchTexts) 
          recentSearchSource.push({ id: text, name: text });
      });
    }

    return recentSearchSource;
  }

  public addToRecentText(searchText: string) {
    if (this.recentSearchSource.length === 0 || this.recentSearchSource[0].name !== searchText) {
      const recentSearchSource: { id: string; name: string }[] = [{ id: searchText, name: searchText }];
      this.recentSearchSource.forEach((entry) => {
        if (entry.name !== searchText && recentSearchSource.length < this.maxNumberOfRecentSearchTexts)
          recentSearchSource.push(entry);
      });

      this.recentSearchSource = recentSearchSource;
    }
  }
}
