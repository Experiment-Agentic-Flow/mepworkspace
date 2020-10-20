import { ContentSearchOptions } from "./content-search-options";
import { Action } from "rxjs/internal/scheduler/Action";
import { ActionsOptions } from "../components/content-panels/action-panel/action-panel-options";

describe('ContentSearchOptions', () => {
  it('should provide an empty search term if has been set to undefined', () => {
    const subject = new ContentSearchOptions();

    // Act
    subject.searchTerm = undefined;

    // Assert
    expect(subject.searchTerm).toEqual('');
  });

  it('should provide an empty search term if has been set to null', () => {
    const subject = new ContentSearchOptions();

    // Act
    subject.searchTerm = null;

    // Assert
    expect(subject.searchTerm).toEqual('');
  });

  it('should trim the search term of whitespace', () => {
    const subject = new ContentSearchOptions();

    // Act
    subject.searchTerm = ' search-term ';

    // Assert
    expect(subject.searchTerm).toEqual('search-term');
  });

  it('should provide a default instance of action options', () => {
    const subject = new ContentSearchOptions();

    // Assert
    expect(subject.actions).toEqual(new ActionsOptions());
  });

  it('should provide enable column header filter by default', () => {
    const subject = new ContentSearchOptions();
    expect(subject.searchResultComponent.enableColumnFilter).toBeTruthy();
  });

  it('should pageSize null by default', () => {
    const subject = new ContentSearchOptions();
    expect(subject.searchResultComponent.pageSize).toBeNull();
  });

});
