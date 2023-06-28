import { SearchResultOptions } from './results-panel.options';

describe('SearchResultsOptions', () => {
  it('should provide enable column header filter by default', () => {
    const subject = new SearchResultOptions();

    expect(subject.enableColumnFilter).toBeTruthy();
  });

  it('should set pageSize to null by default', () => {
    const subject = new SearchResultOptions();

    expect(subject.pageSize).toBeNull();
  });
});
