import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';
import { FormsModule } from '@angular/forms';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';

describe('HomePageComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  const searchFacadeStub = {
    loadProducts: jest.fn(),
    filtersState$: { pipe: jest.fn().mockReturnValue({ subscribe: jest.fn() }) },
    filtersData$: { pipe: jest.fn().mockReturnValue({ subscribe: jest.fn() }) },
  } as any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        SearchBarComponent,
      ],
      providers: [
          { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('productSuggestions input', () => {
    it('should set suggestions and showSuggestions when value is a non-empty array', () => {
      const suggestions = ['Suggestion 1', 'Suggestion 2'];
      component.productSuggestions = suggestions;
      expect(component.suggestions).toEqual(suggestions);
      expect(component.showSuggestions).toBe(true);
    });

    it('should not set suggestions or showSuggestions when value is empty array', () => {
      component.suggestions = ['existing'];
      component.showSuggestions = false;
      component.productSuggestions = [];
      expect(component.suggestions).toEqual(['existing']); // stays unchanged
      expect(component.showSuggestions).toBe(false);
    });

    it('should not set suggestions or showSuggestions when value is undefined', () => {
      component.suggestions = ['existing'];
      component.showSuggestions = false;
      component.productSuggestions = undefined as any;
      expect(component.suggestions).toEqual(['existing']); // stays unchanged
      expect(component.showSuggestions).toBe(false);
    });
  });

  describe('subscribeToFilters', () => {
    let filtersStateSub: any;
    let filtersDataSub: any;

    beforeEach(() => {
      filtersStateSub = { pipe: jest.fn().mockReturnValue({ subscribe: jest.fn(cb => cb({ categories: 'test' })) }) };
      filtersDataSub = { pipe: jest.fn().mockReturnValue({ subscribe: jest.fn(cb => cb({ categories: [{ name: 'Test', value: 'test' }] })) }) };

      (component as any).searchFacade = {
        filtersState$: filtersStateSub,
        filtersData$: filtersDataSub,
      };
    });

    it('should subscribe to filtersState$ and filtersData$ and update component properties', () => {
      component.filtersState = undefined;
      component.filters = undefined;

      component.subscribeToFilters();

      expect(filtersStateSub.pipe).toHaveBeenCalled();
      expect(filtersDataSub.pipe).toHaveBeenCalled();
      expect(component.filtersState).toEqual({ categories: 'test' });
      expect(component.filters).toEqual({ categories: [{ name: 'Test', value: 'test' }] });
    });
  });

  it('should emit when runSearch() is called', () => {
    const spy = jest.spyOn(component.startSearch, 'emit');

    component.searchQuery = 'test'

    component.runSearch();

    expect(spy).toHaveBeenCalledWith('test');
  })

  it('should clear search input', () => {
    component.searchQuery = 'test';

    component.clearSearch();

    expect(component.searchQuery).toEqual('');
  })

  describe('onSuggestionSelected', () => {
    it('should emit suggestionSelected with correct payload', () => {
      component.suggestions = ['sch10 (MaterialSchedule)', 'ABB (Manufacturers)'];
      component.filters = { categories: [], manufacturers: [] } as any;
      component.filtersState = { categories: '', manufacturers: '' } as any;

      const emitSpy = jest.spyOn(component.suggestionSelected, 'emit');
      const suggestion = 'sch10 (MaterialSchedule)';

      component.onSuggestionSelected(suggestion);

      expect(emitSpy).toHaveBeenCalledWith({
        suggestion,
        filters: component.filters,
        filtersState: component.filtersState
      });
      expect(component.showSuggestions).toBe(false);
    });

    it('should set showSuggestions to false even if emit throws', () => {
      jest.spyOn(component.suggestionSelected, 'emit').mockImplementation(() => { throw new Error('fail') });
      component.showSuggestions = true;
      expect(() => component.onSuggestionSelected('test')).toThrow();
      expect(component.showSuggestions).toBe(false);
    });
  });

  describe('onSearchQueryChange', () => {
    it('should emit userInput to searchInput$ when onSearchQueryChange is called', (done) => {
      const testInput = 'abcd';
      component.searchInput$.subscribe(value => {
        expect(value).toBe(testInput);
        done();
      });
      component.onSearchQueryChange(testInput);
    });

    it('should clear suggestions if userInput length is less than 3', () => {
      component.suggestions = ['a', 'b', 'c'];
      component.onSearchQueryChange('ab');
      expect(component.suggestions).toEqual([]);
    });

    it('should not clear suggestions if userInput length is 3 or more', () => {
      component.suggestions = ['a', 'b', 'c'];
      component.onSearchQueryChange('abc');
      expect(component.suggestions).toEqual(['a', 'b', 'c']);
    });
  });

  describe('findSuggestionsProcess', () => {
    beforeEach(() => {
      component.filters = {
        categories: [
          { name: 'Accessories', value: 'accessories' },
          { name: 'Adapters', value: 'adapters' }
        ],
        manufacturers: [
          { name: 'ABB', value: 'abb' },
          { name: 'Accessories', value: 'accessories' }
        ]
      } as any;
    });

    it('should populate suggestions with matching filter names and categories', () => {
      component.findSuggestionsProcess('Acc');
      expect(component.suggestions).toContain('Accessories (Categories)');
      expect(component.suggestions).toContain('Accessories (Manufacturers)');
      expect(component.suggestions.length).toBeGreaterThanOrEqual(2);
    });

    it('should sort suggestions alphabetically and limit to 10', () => {
      component.filters = {
        categories: [
          { name: 'A1', value: 'a1' },
          { name: 'A2', value: 'a2' },
          { name: 'A3', value: 'a3' },
          { name: 'A4', value: 'a4' },
          { name: 'A5', value: 'a5' },
          { name: 'A6', value: 'a6' },
          { name: 'A7', value: 'a7' },
          { name: 'A8', value: 'a8' },
          { name: 'A9', value: 'a9' },
          { name: 'A10', value: 'a10' },
          { name: 'A11', value: 'a11' },
        ]
      } as any;
      component.findSuggestionsProcess('A');
      expect(component.suggestions.length).toBe(10);
      expect(component.suggestions).toEqual(['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']);
    });

    it('should emit findProductSuggestions if no filter suggestions found', () => {
      const spy = jest.spyOn(component.findProductSuggestions, 'emit');
      component.findSuggestionsProcess('ZZZ');
      expect(component.suggestions.length).toBe(0);
      expect(spy).toHaveBeenCalledWith('ZZZ');
    });
  });

  describe('getSuggestionPrefix', () => {
    it('should return the part before the parenthesis, trimmed at the end', () => {
      expect(component.getSuggestionPrefix('sch10 (MaterialSchedule)')).toBe('sch10');
      expect(component.getSuggestionPrefix('ABB (Manufacturers)')).toBe('ABB');
      expect(component.getSuggestionPrefix('NoParens')).toBe('NoParens');
      expect(component.getSuggestionPrefix('  sch10   (MaterialSchedule)')).toBe('sch10');
    });
  });

  describe('getSuggestionSuffix', () => {
    it('should return the parenthesis part with leading space if present', () => {
      expect(component.getSuggestionSuffix('sch10 (MaterialSchedule)')).toBe(' (MaterialSchedule)');
      expect(component.getSuggestionSuffix('ABB (Manufacturers)')).toBe(' (Manufacturers)');
      expect(component.getSuggestionSuffix('NoParens')).toBe('');
      expect(component.getSuggestionSuffix('sch10()')).toBe(' ()');
    });
  });
});
