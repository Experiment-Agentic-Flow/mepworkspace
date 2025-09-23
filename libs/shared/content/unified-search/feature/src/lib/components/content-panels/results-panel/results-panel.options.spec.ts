import { SearchResultOptions } from './results-panel.options';

describe('SearchResultsOptions', () => {
  it('should provide enable column header filter by default', () => {
    const subject = new SearchResultOptions();

    expect(subject.enableColumnFilter).toBeTruthy();
  });

  it('should set pageSize to 100 by default', () => {
    const subject = new SearchResultOptions();

    expect(subject.pageSize).toBe(100);
  });

  describe('set pageSize', () => {
    it('should change pageSize value', () => {
      const subject = new SearchResultOptions();
      
      subject.pageSize = 56;

      expect(subject.pageSize).toBe(56);
    });

    it('should throw an error if the new value is more than 100', () => {
      const subject = new SearchResultOptions();

      expect(() => subject.pageSize = 150).toThrow();
      expect(subject.pageSize).toBe(100);
    });
  });
});
