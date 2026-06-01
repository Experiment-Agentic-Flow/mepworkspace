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
    jest.resetAllMocks();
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

  describe('focus', () => {
    it('should call focus on the native element when nativeElement is defined', () => {
      const focusSpy = jest.fn();
      component.input = { nativeElement: { focus: focusSpy } } as unknown as ElementRef;

      component.focus();

      expect(focusSpy).toHaveBeenCalledTimes(1);
    });

    it('should not throw when nativeElement is falsy', () => {
      component.input = { nativeElement: undefined } as ElementRef;

      expect(() => component.focus()).not.toThrow();
    });
  });

  describe('findMatch', () => {
    it('should return true when the input value matches the formatted item', () => {
      component.input = { nativeElement: { value: 'text' } } as unknown as ElementRef;
      component.formatter = () => 'text';

      expect(component.findMatch('text')).toBeTruthy();
    });

    it('should return false when the input value does not match the formatted item', () => {
      component.input = { nativeElement: { value: 'other' } } as unknown as ElementRef;
      component.formatter = () => 'text';

      expect(component.findMatch('someItem')).toBeFalsy();
    });
  });

  describe('sameLocaleLowerCase', () => {
    it('should return false when the strings are different', () => {
      expect(component.sameLocaleLowerCase('a', 'b')).toBeFalsy();
    });

    it('should return true when the strings are the same', () => {
      expect(component.sameLocaleLowerCase('a', 'a')).toBeTruthy();
    });
  });
});
