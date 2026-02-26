import { ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { TestHelper } from '../../test-helper';
import { BaseButton } from "./base-button";

describe(BaseButton.name, () => {
  let baseButton: BaseButton;

  beforeEach(() => {
    baseButton = new BaseButton();
    baseButton.id = "btn";
    TestBed.configureTestingModule({
      providers: [
        provideZoneChangeDetection()
      ]
    });
  });

  test('should create with default text', () => {
    expect(baseButton).toBeTruthy();
  });

  test('should click button on keyup space', () => {
    const emit = jest.spyOn(baseButton.onButton, 'emit');
    baseButton.onKeyUp(new KeyboardEvent('keyup', {key: ' '}));
    expect(emit).toHaveBeenCalled();
  });

  test('should click button on keyup Enter', () => {
    const emit = jest.spyOn(baseButton.onButton, 'emit');
    baseButton.onKeyUp(new KeyboardEvent('keyup', {key: 'Enter'}));
    expect(emit).toHaveBeenCalled();
  });

  test('should not click button on keyup Tab', () => {
    const emit = jest.spyOn(baseButton.onButton, 'emit');
    baseButton.onKeyUp(new KeyboardEvent('keyup', {key: 'Tab'}));
    expect(emit).not.toHaveBeenCalled();
  });
});
