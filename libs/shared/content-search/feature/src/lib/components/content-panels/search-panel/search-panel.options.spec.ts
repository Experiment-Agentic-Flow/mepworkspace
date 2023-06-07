import { SearchOptions } from "./search-panel.options";

describe('SearchOptions', () => {
  it('should provide an empty search term if has been set to undefined', () => {
    const subject = new SearchOptions();
    subject.searchTerm = undefined;

    expect(subject.searchTerm).toEqual('');
  });

  it('should provide an empty search term if has been set to null', () => {
    const subject = new SearchOptions();
    subject.searchTerm = null;

    expect(subject.searchTerm).toEqual('');
  });

  it('should trim the search term of whitespace', () => {
    const subject = new SearchOptions();
    subject.searchTerm = ' search-term ';

    expect(subject.searchTerm).toEqual('search-term');
  });

  const cases: any = [true,false];
  
  cases.forEach((data) => {
    it('should provide true for hideProviderDropdown has been set to true', () => {
      const subject = new SearchOptions();
      subject.hideProviderDropdown = data;

      if(data) {
        expect(subject.hideProviderDropdown).toBeTrue();
      } else {        
        expect(subject.hideProviderDropdown).toBeFalse();
      }
    });
  })
});
