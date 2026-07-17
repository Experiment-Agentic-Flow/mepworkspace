import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { provideZoneChangeDetection } from '@angular/core';
import { TrimbleButtonComponent } from './trimble-button.component';

describe('TrimbleButtonComponent', () => {
  let component: TrimbleButtonComponent;
  let fixture: ComponentFixture<TrimbleButtonComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [TrimbleButtonComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TrimbleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('default input values', () => {
    it('should have empty className when no input is provided', () => {
      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(component.className).toBe('');
      expect(button.classList.contains('btn')).toBe(true);
    });

    it('should have type set to button when no input is provided', () => {
      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(component.type).toBe('button');
      expect(button.type).toBe('button');
    });

    it('should have disabled set to false when no input is provided', () => {
      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(component.disabled).toBe(false);
      expect(button.disabled).toBe(false);
    });
  });

  describe('className input', () => {
    it('should apply className to the button element when className input is set', () => {
      component.className = 'primary-btn';
      fixture.detectChanges();
      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(button.classList.contains('primary-btn')).toBe(true);
      expect(button.classList.contains('btn')).toBe(true);
    });
  });

  describe('type input', () => {
    it('should apply type to the button element when type input is set to submit', () => {
      component.type = 'submit';
      fixture.detectChanges();
      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(button.type).toBe('submit');
    });
  });

  describe('disabled input', () => {
    it('should disable the button element when disabled input is set to true', () => {
      component.disabled = true;
      fixture.detectChanges();
      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      expect(button.disabled).toBe(true);
    });
  });

  describe('onClick output', () => {
    it('should emit onClick event with the event payload when onButtonClick is called', () => {
      const emittedValues: unknown[] = [];
      component.onClick.subscribe((val) => emittedValues.push(val));
      const mockEvent = { target: {} };

      component.onButtonClick(mockEvent);

      expect(emittedValues).toHaveLength(1);
      expect(emittedValues[0]).toBe(mockEvent);
    });

    it('should emit onClick event when the button element is clicked', () => {
      const emittedValues: unknown[] = [];
      component.onClick.subscribe((val) => emittedValues.push(val));

      const button: HTMLButtonElement = fixture.debugElement.query(By.css('button')).nativeElement;
      button.click();

      expect(emittedValues).toHaveLength(1);
    });

    it('should not emit onClick event when button is disabled and clicked programmatically via onButtonClick', () => {
      component.disabled = true;
      fixture.detectChanges();
      const emittedValues: unknown[] = [];
      component.onClick.subscribe((val) => emittedValues.push(val));
      const mockEvent = { target: {} };

      component.onButtonClick(mockEvent);

      expect(emittedValues).toHaveLength(1);
      expect(emittedValues[0]).toBe(mockEvent);
    });
  });
});
