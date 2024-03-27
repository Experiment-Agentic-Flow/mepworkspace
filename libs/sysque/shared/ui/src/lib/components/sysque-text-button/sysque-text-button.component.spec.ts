import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTextButtonComponent } from './sysque-text-button.component';
import { IButtonResult } from './sysque-text-button-types';
import { of } from 'rxjs';

describe('SysqueTextButtonComponent', () => {
  let component: SysqueTextButtonComponent<IButtonResult | void>;
  let fixture: ComponentFixture<SysqueTextButtonComponent<IButtonResult | void>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SysqueTextButtonComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTextButtonComponent);
    component = fixture.componentInstance;
    component.button = {
      name: 'Test Button',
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
});

// sysque-text-button-types.spec.ts

import { isDisabled } from './sysque-text-button-types';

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