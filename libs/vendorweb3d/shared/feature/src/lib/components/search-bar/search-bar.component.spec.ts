import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';
import { FormsModule } from '@angular/forms';

describe('HomePageComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        SearchBarComponent,
      ],
      providers: [],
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

    it('should sort suggestions alphabetically and limit to 5', () => {
      // Adaugă mai multe sugestii pentru a testa limitarea la 5
      component.filters = {
        categories: [
          { name: 'A1', value: 'a1' },
          { name: 'A2', value: 'a2' },
          { name: 'A3', value: 'a3' },
          { name: 'A4', value: 'a4' },
          { name: 'A5', value: 'a5' },
          { name: 'A6', value: 'a6' }
        ]
      } as any;
      component.findSuggestionsProcess('A');
      expect(component.suggestions.length).toBe(5);
      expect(component.suggestions).toEqual([
        'A1 (Categories)',
        'A2 (Categories)',
        'A3 (Categories)',
        'A4 (Categories)',
        'A5 (Categories)'
      ]);
    });

    it('should emit findProductSuggestions if no filter suggestions found', () => {
      const spy = jest.spyOn(component.findProductSuggestions, 'emit');
      component.findSuggestionsProcess('ZZZ');
      expect(component.suggestions.length).toBe(0);
      expect(spy).toHaveBeenCalledWith('ZZZ');
    });
  });

  describe('selectSuggestion', () => {
    it('should emit nameOnly, clear suggestions and hide suggestions', () => {
      const spy = jest.spyOn(component.suggestionSelected, 'emit');
      component.suggestions = ['Accessories (Categories)', 'Adapters (Categories)'];
      component.showSuggestions = true;
      component.searchQuery = 'Accessories';

      component.selectSuggestion('Accessories (Categories)');

      expect(component.showSuggestions).toBe(false);
      expect(component.searchQuery).toBe('');
      expect(spy).toHaveBeenCalledWith('Accessories');
      expect(component.suggestions).toEqual([]);
    });

    it('should emit nameOnly and not clear searchQuery if suggestion not in suggestions', () => {
      const spy = jest.spyOn(component.suggestionSelected, 'emit');
      component.suggestions = ['Adapters (Categories)'];
      component.showSuggestions = true;
      component.searchQuery = 'Accessories';

      component.selectSuggestion('Accessories (Categories)');

      expect(component.showSuggestions).toBe(false);
      expect(component.searchQuery).toBe('Accessories');
      expect(spy).toHaveBeenCalledWith('Accessories');
      expect(component.suggestions).toEqual([]);
    });
  });
});
