import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, Input, Output, EventEmitter, ElementRef, ViewChild } from "@angular/core";
import { TextInputValidatorBase } from "../../directives/text-input/text-input-validator-base";
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { GetSuggestionsDataSourceComponent } from '../../data-sources/get-suggestions-data-source/get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from '../../data-sources/selected-item-data-source/selected-item-data-source.component';
import { KeysDownDirective } from '../../directives/on-keys/keysdown.directive';
//import { SimpleTextInputWithAutoSuggestOptionsComponent } from '@hcworkspace/ecui/ui-common';


describe('GetSuggestionsDataSourceComponent', () => {
  let component: GetSuggestionsDataSourceComponent;
  let fixture: ComponentFixture<GetSuggestionsDataSourceComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [GetSuggestionsDataSourceComponent,SelectedItemDataSourceComponent,KeysDownDirective],
      imports: [FormsModule, RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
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

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it("update the suggestions for", () => {
    expect(component.suggestions.length).toBe(0);
    const suggestionString = "test";
    component.updateSuggestionsFor(suggestionString);

    // TODO: In beforeEach returning suggestions as empty array
    expect(component.suggestions.length).toBe(0);
  });
});
