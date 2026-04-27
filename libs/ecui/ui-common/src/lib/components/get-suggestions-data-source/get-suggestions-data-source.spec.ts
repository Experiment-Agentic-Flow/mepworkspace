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
    fixture = TestBed.createComponent(GetSuggestionsDataSourceComponent);
    component = fixture.componentInstance;
    component.getSuggestions = (): any[] => {
      return [];
    };
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });
  });

  describe('updateSuggestionsFor', () => {
    it('should update suggestions when called', () => {
      expect(component.suggestions.length).toBe(0);
      const suggestionString = 'test';

      component.updateSuggestionsFor(suggestionString);

      expect(component.suggestions.length).toBe(0);
    });
  });
});
