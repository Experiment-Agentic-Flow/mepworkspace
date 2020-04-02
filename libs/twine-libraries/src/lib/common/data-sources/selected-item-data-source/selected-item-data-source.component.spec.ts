import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, Input, Output, EventEmitter, ElementRef, ViewChild } from '@angular/core';
import { TextInputValidatorBase } from '../../directives/text-input/text-input-validator-base';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';
import { Router } from '@angular/router';

import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { GetSuggestionsDataSourceComponent } from '../../data-sources/get-suggestions-data-source/get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from '../../data-sources/selected-item-data-source/selected-item-data-source.component';
import { KeysDownDirective } from '../../directives/on-keys/keysdown.directive';
import { SimpleTextInputWithAutoSuggestOptionsComponent } from '../../simple-controls/simple-text-input-with-auto-suggest-options/simple-text-input-with-auto-suggest-options.component';

describe('SelectedItemDataSourceComponent', () => {
  let component: SelectedItemDataSourceComponent;
  let fixture: ComponentFixture<SelectedItemDataSourceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        SimpleTextInputWithAutoSuggestOptionsComponent,
        GetSuggestionsDataSourceComponent,
        SelectedItemDataSourceComponent,
        KeysDownDirective
      ],
      imports: [FormsModule, MatIconModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectedItemDataSourceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  // it('should create1', () => {
  //   const spy = spyOnProperty(component, 'selectedItem').and.returnValue('item');
  //   expect(component.selectedItem).toBe('item');
  //   expect(spy).toHaveBeenCalled();

  //   // component.selectedItem();
  //   // fixture.detectChanges();
  //   // expect(component.selectedItem).toBe('item');
  //   // expect(spy).toHaveBeenCalled();
  // });

  // it('should create2', () => {

  //   const items: Array<string>  = ['hasdg','asdasd','dasd','dasdasd'];

  //   const spy = spyOnProperty(component, 'items').and.returnValue([items]);
  //   component.select()
  //   expect(component.selectedItem).toBe('hasdg');
  //   expect(spy).toHaveBeenCalled();

    
  // });
});
