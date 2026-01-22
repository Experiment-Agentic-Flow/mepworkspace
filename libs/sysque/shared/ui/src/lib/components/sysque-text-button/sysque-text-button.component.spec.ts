/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTextButtonComponent } from './sysque-text-button.component';
import { IButtonResult } from './sysque-text-button-types';
import { of } from 'rxjs';

describe('SysqueTextButtonComponent', () => {
  let component: SysqueTextButtonComponent<IButtonResult | void>;
  let fixture: ComponentFixture<SysqueTextButtonComponent<IButtonResult | void>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SysqueTextButtonComponent, MockComponent(DxButtonComponent) ],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTextButtonComponent);
    component = fixture.componentInstance;
    component.button = {
      name: 'Test Button',
      isBordered: true,
      imageSrc: 'test-image-src',
      click: () => of({ title: 'Clicked' })
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set immutable fields on init', () => {
    const setImmutableFieldsSpy = jest.spyOn(component, 'setImmutableFields');
    component.ngOnInit();
    expect(setImmutableFieldsSpy).toHaveBeenCalled();
  });
  
  it('should handle button click', () => {
    const handleClickResultSpy = jest.spyOn(component, 'handleClickResult');
    component.onButtonClick();
    expect(handleClickResultSpy).toHaveBeenCalledWith({ title: 'Clicked' });
  });

  it('should return the correct isBorder value', () => {
    expect(component.isBordered).toBeTruthy();
  });
  
  it('should return true if imageSrc is not undefined or empty', () => {
    expect(component.hasImage).toBeTruthy();
  });
  
  it('should return the correct imageSrc value', () => {
    expect(component.imageSrc).toBe('test-image-src');
  });
});

// sysque-text-button-types.spec.ts

import { isDisabled } from './sysque-text-button-types';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxButtonComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('isDisabled', () => {
  it('should return true if isDisabled function returns true', () => {
    const item = { isDisabled: () => true };
    expect(isDisabled(item)).toBe(true);
  });

  it('should return false if isDisabled function returns false', () => {
    const item = { isDisabled: () => false };
    expect(isDisabled(item)).toBe(false);
  });

  it('should return false if isDisabled function is not defined', () => {
    const item = {};
    expect(isDisabled(item)).toBe(false);
  });
});