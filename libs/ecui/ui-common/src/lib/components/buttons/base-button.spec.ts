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

  describe('component creation', () => {
    it('should create with default text', () => { // COVERAGE_ONLY
      expect(baseButton).toBeTruthy();
    });
  });

  describe('onKeyUp', () => {
    it('should click button on keyup space', () => {
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.onKeyUp(new KeyboardEvent('keyup', {key: ' '}));
      expect(emit).toHaveBeenCalled();
    });

    it('should click button on keyup Enter', () => {
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.onKeyUp(new KeyboardEvent('keyup', {key: 'Enter'}));
      expect(emit).toHaveBeenCalled();
    });

    it('should not click button on keyup Tab', () => {
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.onKeyUp(new KeyboardEvent('keyup', {key: 'Tab'}));
      expect(emit).not.toHaveBeenCalled();
    });
  });
});
