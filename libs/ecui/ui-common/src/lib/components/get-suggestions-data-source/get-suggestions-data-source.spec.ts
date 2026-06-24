import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { GetSuggestionsDataSourceComponent } from './get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from '../selected-item-data-source/selected-item-data-source.component';
import { KeysDownDirective } from '@hcworkspace/ecui/utils-common';

describe('GetSuggestionsDataSourceComponent', () => {
  let component: GetSuggestionsDataSourceComponent;
  let fixture: ComponentFixture<GetSuggestionsDataSourceComponent>;
  let getSuggestionsMock: jest.Mock;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [KeysDownDirective, FormsModule, RouterTestingModule,
        SelectedItemDataSourceComponent,
        GetSuggestionsDataSourceComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    getSuggestionsMock = jest.fn().mockReturnValue([]);
    fixture = TestBed.createComponent(GetSuggestionsDataSourceComponent);
    component = fixture.componentInstance;
    component.getSuggestions = getSuggestionsMock;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });
  });

  describe('updateSuggestionsFor', () => {
    it('should call getSuggestions with the provided value when updateSuggestionsFor is called', () => {
      const suggestionString = 'test';

      component.updateSuggestionsFor(suggestionString);

      expect(getSuggestionsMock).toHaveBeenCalledWith(suggestionString);
    });

    it('should update suggestions with the data returned by getSuggestions when called', () => {
      const mockSuggestions = ['suggestion1', 'suggestion2'];
      getSuggestionsMock.mockReturnValue(mockSuggestions);

      component.updateSuggestionsFor('query');

      expect(component.suggestions).toEqual(mockSuggestions);
    });
  });

  describe('suggestions getter', () => {
    it('should auto-initialize by calling getSuggestions with empty string when suggestions are first accessed', () => {
      getSuggestionsMock.mockReturnValue(['item1', 'item2']);

      const result = component.suggestions;

      expect(getSuggestionsMock).toHaveBeenCalledWith('');
      expect(result).toEqual(['item1', 'item2']);
    });

    it('should return cached suggestions without re-calling getSuggestions when already initialized', () => {
      const mockSuggestions = ['cached'];
      getSuggestionsMock.mockReturnValue(mockSuggestions);
      component.updateSuggestionsFor('initial');
      getSuggestionsMock.mockClear();

      const result = component.suggestions;

      expect(getSuggestionsMock).not.toHaveBeenCalled();
      expect(result).toEqual(mockSuggestions);
    });
  });
});
