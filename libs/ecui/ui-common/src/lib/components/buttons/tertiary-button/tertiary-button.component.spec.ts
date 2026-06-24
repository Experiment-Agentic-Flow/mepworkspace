import { ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from '../../../test-helper';
import { TertiaryButtonComponent } from "./tertiary-button.component"
import { KeyboardEventKey } from "../../common/keyboard";

describe(TertiaryButtonComponent.name, () => {
  let component: TertiaryButtonComponent;
  let fixture: ComponentFixture<TertiaryButtonComponent>;

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TertiaryButtonComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TertiaryButtonComponent);
    component = fixture.componentInstance;
    component.id = "sb";
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should render the button element when component is created', () => {
      expect(component).toBeTruthy();
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`${component.id}Button`])).toEqual([]);
    });
  });

  describe('text', () => {
    it('should render the given text when text input is set', () => {
      component.text = "Tertiary Button";
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      const span = button.querySelector('span');
      expect(span).not.toBeNull();
      expect(span.textContent?.trim()).toBe("Tertiary Button");
    });
  });

  describe('isButtonMedium', () => {
    it('should apply text-button-medium class when isButtonMedium is true', () => {
      component.isButtonMedium = true;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList).toContain('text-button-medium');
    });

    it('should apply text-button class when isButtonMedium is false', () => {
      component.isButtonMedium = false;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList).toContain('text-button');
    });
  });

  describe('disabled', () => {
    it('should disable the button when disabled input is true', () => {
      component.disabled = true;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      expect(button.disabled).toBe(true);
    });

    it('should not disable the button when disabled input is false', () => {
      component.disabled = false;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      expect(button.disabled).toBe(false);
    });
  });

  describe('width and height', () => {
    it('should apply inline width style when width input is set', () => {
      component.width = '200px';
      fixture.detectChanges();

      const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
      expect(button.style.width).toBe('200px');
    });

    it('should apply inline height style when height input is set', () => {
      component.height = '48px';
      fixture.detectChanges();

      const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
      expect(button.style.height).toBe('48px');
    });
  });

  describe('buttonClicked', () => {
    it('should emit onButton event with the original event when buttonClicked is called', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const event = new Event('click');
      component.buttonClicked(event);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(event);
    });

    it('should emit onButton event when button element is clicked in the DOM', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
      button.click();
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onKeyUp', () => {
    it('should emit onButton event when Enter key is pressed', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const event = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      component.onKeyUp(event);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(event);
    });

    it('should emit onButton event when Space key is pressed', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const event = { key: KeyboardEventKey.Space } as KeyboardEvent;
      component.onKeyUp(event);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(event);
    });

    it('should not emit onButton event when an unrelated key is pressed', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
