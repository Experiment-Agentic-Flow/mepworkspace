import { TestBed } from '@angular/core/testing';
import { SearchSuggestionService } from './search-suggestions.service';
import { Filters, FiltersState } from 'libs/vendorweb3d/search/model/src/lib/models/filter.model';

describe('SearchSuggestionService', () => {
  let service: SearchSuggestionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchSuggestionService],
    });
    service = TestBed.inject(SearchSuggestionService);
  });

  const filtersData: Filters = {
    categories: [
      { name: 'Accessories', value: 'cat-acc', count: 10 },
      { name: 'Pipe', value: 'pipe', count: 10 },
      { name: 'Valve', value: 'valve', count: 5 }
    ],
    manufacturers: [
      { name: 'Accessories', value: 'man-acc', count: 3 },
      { name: 'BrandA', value: 'a', count: 3 }
    ],
    materials: [],
    installTypes: [],
    productTypes: [],
    materialSchedule: [],
    pressureClass: []
  };

  const filtersState: FiltersState = {
    categories: '',
    manufacturers: '',
    materials: '',
    installTypes: '',
    productTypes: '',
    path: '',
    manufProductLine: 0,
    materialSchedule: '',
    pressureClass: '',
    touched: false
  };

  it('should set filter state and query when suggestion matches a filter (no parens)', () => {
    const setFiltersState = jest.fn();
    const setFilterQuery = jest.fn();
    const startSearchProcess = jest.fn();

    service.handleSuggestionSelected(
      'BrandA',
      filtersData,
      filtersState,
      setFiltersState,
      setFilterQuery,
      startSearchProcess
    );

    expect(setFiltersState).toHaveBeenCalledWith({
      ...filtersState,
      manufacturers: 'a',
      touched: true
    });
    expect(setFilterQuery).toHaveBeenCalledWith('manufacturers', 'a');
    expect(startSearchProcess).not.toHaveBeenCalled();
  });

  it('should set filter state and query when suggestion matches a filter', () => {
    const setFiltersState = jest.fn();
    const setFilterQuery = jest.fn();
    const startSearchProcess = jest.fn();

    service.handleSuggestionSelected(
      'Accessories (Categories)',
      filtersData,
      filtersState,
      setFiltersState,
      setFilterQuery,
      startSearchProcess
    );

    expect(setFiltersState).toHaveBeenCalledWith({
      ...filtersState,
      categories: 'cat-acc',
      touched: true
    });
    expect(setFilterQuery).toHaveBeenCalledWith('categories', 'cat-acc');
    expect(startSearchProcess).not.toHaveBeenCalled();
  });

  it('should call startSearchProcess when suggestion does not match any filter', () => {
    const setFiltersState = jest.fn();
    const setFilterQuery = jest.fn();
    const startSearchProcess = jest.fn();

    service.handleSuggestionSelected(
      'NonExisting',
      filtersData,
      filtersState,
      setFiltersState,
      setFilterQuery,
      startSearchProcess
    );

    expect(setFiltersState).not.toHaveBeenCalled();
    expect(setFilterQuery).not.toHaveBeenCalled();
    expect(startSearchProcess).toHaveBeenCalledWith('NonExisting');
  });

  it('should call redirectToProducts if filter is found and redirectToProducts is provided', () => {
    const setFiltersState = jest.fn();
    const setFilterQuery = jest.fn();
    const startSearchProcess = jest.fn();
    const redirectToProducts = jest.fn();

    service.handleSuggestionSelected(
      'Pipe (categories)',
      filtersData,
      filtersState,
      setFiltersState,
      setFilterQuery,
      startSearchProcess,
      redirectToProducts
    );

    expect(setFiltersState).toHaveBeenCalled();
    expect(setFilterQuery).toHaveBeenCalled();
    expect(redirectToProducts).toHaveBeenCalled();
    expect(startSearchProcess).not.toHaveBeenCalled();
  });

  it('should match filterType with key ignoring case', () => {
    const setFiltersState = jest.fn();
    const setFilterQuery = jest.fn();
    const startSearchProcess = jest.fn();

    service.handleSuggestionSelected(
      'Accessories (Categories)',
      filtersData,
      filtersState,
      setFiltersState,
      setFilterQuery,
      startSearchProcess
    );

    expect(setFiltersState).toHaveBeenCalledWith({
      ...filtersState,
      categories: 'cat-acc',
      touched: true
    });
    expect(setFilterQuery).toHaveBeenCalledWith('categories', 'cat-acc');
    expect(startSearchProcess).not.toHaveBeenCalled();
  });
});