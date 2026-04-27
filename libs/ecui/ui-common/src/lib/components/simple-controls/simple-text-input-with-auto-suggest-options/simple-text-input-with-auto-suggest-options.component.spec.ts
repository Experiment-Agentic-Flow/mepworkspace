import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { KeysDownDirective } from '@hcworkspace/ecui/utils-common';
import { GetSuggestionsDataSourceComponent } from '../../get-suggestions-data-source/get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from '../../selected-item-data-source/selected-item-data-source.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SimpleTextInputWithAutoSuggestOptionsComponent } from './simple-text-input-with-auto-suggest-options.component';

describe('SimpleTextInputWithAutoSuggestOptionsComponent', () => {
  let component: SimpleTextInputWithAutoSuggestOptionsComponent;
  let fixture: ComponentFixture<SimpleTextInputWithAutoSuggestOptionsComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        SimpleTextInputWithAutoSuggestOptionsComponent,
        KeysDownDirective,
        FormsModule, RouterTestingModule, 
        GetSuggestionsDataSourceComponent,
        SelectedItemDataSourceComponent,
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
    fixture = TestBed.createComponent(SimpleTextInputWithAutoSuggestOptionsComponent);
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

  describe('findMatch', () => {
    it('should return true when the input value matches the formatted item', () => {
      component.input = {
        nativeElement: {
          focus: () => {}
        }
      };
      component.focus();

      fixture.detectChanges();

      component.input = { nativeElement: undefined } as ElementRef;
      component.focus();

      component.input = {
        nativeElement: {
          value: 'text'
        }
      };
      component.formatter = text => 'text';
      component.findMatch('text');
      expect(component.findMatch('text')).toBeTruthy();
    });
  });

  describe('sameLocaleLowerCase', () => {
    it('should check the strings are same', () => {
      const str = 'a';
      const str1 = 'b';
      expect(component.sameLocaleLowerCase(str, str1)).toBeFalsy();
      expect(component.sameLocaleLowerCase(str, str)).toBeTruthy();
    });
  });
});
