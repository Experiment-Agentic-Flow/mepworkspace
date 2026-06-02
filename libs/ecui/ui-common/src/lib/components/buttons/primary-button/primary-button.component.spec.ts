import { ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from '../../../test-helper';
import { PrimaryButtonComponent } from "./primary-button.component"
import { Router } from "@angular/router";
import { KeyboardEventKey } from "../../common/keyboard";

describe(PrimaryButtonComponent.name, () => {
  let component: PrimaryButtonComponent;
  let fixture: ComponentFixture<PrimaryButtonComponent>;

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, PrimaryButtonComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrimaryButtonComponent);
    component = fixture.componentInstance;
    component.id = "pb";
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
      component.text = "Primary Button";
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const textSpan = helper.getByClassName<HTMLSpanElement>('flex-Fill');
      expect(textSpan).toBeDefined();
      expect(textSpan.textContent?.trim()).toBe("Primary Button");
    });
  });

  describe('charIcon', () => {
    it('should render the char icon on the left side when rightIcon is false', () => {
      component.charIcon = "+";
      component.rightIcon = false;
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Left`);
      expect(elem).toBeDefined();
      expect(elem.innerHTML).toBe(component.charIcon);
    });

    it('should render the char icon on the right side when rightIcon is true', () => {
      component.charIcon = "+";
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Right`);
      expect(elem).toBeDefined();
      expect(elem.innerHTML).toBe(component.charIcon);
    });
  });

  describe('buttonClicked', () => {
    it('should navigate to the given router link when routerLink is set', () => {
      component.routerLink = "libraries";
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.buttonClicked(new Event('click'));
      expect(routerSpy).toHaveBeenCalledWith(['libraries']);
    });

    it('should emit onButton event and not navigate when routerLink is not set', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const emitSpy = jest.spyOn(component.onButton, 'emit');
      const event = new Event('click');
      component.buttonClicked(event);
      expect(emitSpy).toHaveBeenCalledWith(event);
      expect(routerSpy).not.toHaveBeenCalled();
    });
  });

  describe('onKeyUp', () => {
    it('should call buttonClicked when onKeyUp event is triggered with Enter key', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked');
      component.onKeyUp(({ key: KeyboardEventKey.Enter }) as KeyboardEvent);
      expect(buttonClickedSpy).toHaveBeenCalled();
    });

    it('should not call buttonClicked when onKeyUp event is triggered with Space key', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked');
      component.onKeyUp(({ key: KeyboardEventKey.Space }) as KeyboardEvent);
      expect(buttonClickedSpy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
