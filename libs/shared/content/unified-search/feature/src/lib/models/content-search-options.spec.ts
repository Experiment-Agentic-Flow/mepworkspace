import { ActionsOptions } from '../components/content-panels/action-panel/action-panel.options';
import { SearchResultOptions } from '../components/content-panels/results-panel/results-panel.options';
import { SearchOptions } from '../components/content-panels/search-panel/search-panel.options';
import { ContentSearchOptions } from './content-search-options';

describe('ContentSearchOptions', () => {
  it('should provide a default instance of search options', () => {
    const subject = new ContentSearchOptions();

    expect(subject.search).toEqual(new SearchOptions());
  });

  it('should provide a default instance of action options', () => {
    const subject = new ContentSearchOptions();

    expect(subject.actions).toEqual(new ActionsOptions());
  });

  it('should provide a default instance of search result options', () => {
    const subject = new ContentSearchOptions();

    expect(subject.searchResults).toEqual(new SearchResultOptions());
  });
});
