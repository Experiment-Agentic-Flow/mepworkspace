import { ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from '../../../test-helper';
import { SecondaryButtonComponent } from "./secondary-button.component"
import { KeyboardEventKey } from "../../common/keyboard";

describe(SecondaryButtonComponent.name, () => {
  let component: SecondaryButtonComponent;
  let fixture: ComponentFixture<SecondaryButtonComponent>;

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, SecondaryButtonComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SecondaryButtonComponent);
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
      component.text = "Secondary Button";
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      const span = button.querySelector('span');
      expect(span).not.toBeNull();
      expect(span.textContent?.trim()).toBe("Secondary Button");
    });
  });

  describe('darkGreyBgColor', () => {
    it('should apply secondary-button-dark-grey class when darkGreyBgColor is true', () => {
      component.darkGreyBgColor = true;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList).toContain('secondary-button-dark-grey');
    });

    it('should not apply secondary-button-dark-grey class when darkGreyBgColor is false', () => {
      component.darkGreyBgColor = false;
      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList).not.toContain('secondary-button-dark-grey');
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
    it('should emit onButton event when button is clicked', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const event = new Event('click');
      component.buttonClicked(event);
      expect(emitSpy).toHaveBeenCalledWith(event);
    });

    it('should emit onButton event when button element is clicked in the DOM', () => {
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
      button.click();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onKeyUp', () => {
    it('should call buttonClicked when Enter key is pressed', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked');
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(buttonClickedSpy).toHaveBeenCalled();
    });

    it('should call buttonClicked when Space key is pressed', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked');
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(buttonClickedSpy).toHaveBeenCalled();
    });

    it('should not call buttonClicked when an unrelated key is pressed', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked');
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(buttonClickedSpy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
