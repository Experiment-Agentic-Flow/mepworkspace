import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from '../../../test-helper';
import { PrimaryButtonComponent } from "./primary-button.component"
import { Router } from "@angular/router";
import { TextButton } from "../text-button/text-button";
import { KeyboardEventKey } from "../../common/keyboard";

describe(PrimaryButtonComponent.name, () => {
  let component: PrimaryButtonComponent;
  let fixture: ComponentFixture<PrimaryButtonComponent>;

  beforeEach(async() => {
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
    it('should create with default text', () => {
      expect(component).toBeTruthy();
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`${component.id}Button`])).toEqual([]);
    });
  });

  describe('text', () => {
    it('should create with given text', () => {
      component.text = "Primary Button";
      fixture.detectChanges();

      expect(component.text).toBe("Primary Button");
    });
  });

  describe('charIcon', () => {
    it('should create with left char icon', () => {
      component.charIcon = "+";
      component.rightIcon = false;
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Left`);
      expect(elem).toBeDefined();
      expect(elem.innerHTML).toBe(component.charIcon);
    });

    it('should create with right char icon', () => {
      component.charIcon = "+";
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Right`);
      expect(elem).toBeDefined();
      expect(elem.innerHTML).toBe(component.charIcon);
    });
  });

  describe('buttonClicked', () => {
    it('should navigate to the given router link', () => {
      component.routerLink = "libraries";
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.buttonClicked(new Event('click'));
      expect(routerSpy).toHaveBeenCalledWith(['libraries']);
    });

    it('should call the child component method', () => {
      TextButton.prototype.buttonClicked = jest.fn(() =>'buttonClicked');
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.buttonClicked(new Event('click'));
      expect(TextButton.prototype.buttonClicked).toHaveBeenCalled();
      expect(routerSpy).not.toHaveBeenCalled();
    });
  });

  describe('onKeyUp', () => {
    it('should call buttonClicked() if onKeyUp event triggered with Enter key', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked')
      component.onKeyUp(({ key: KeyboardEventKey.Enter }) as KeyboardEvent);
      expect(buttonClickedSpy).toHaveBeenCalled();
    });

    it('should not call buttonClicked() if onKeyUp event triggered with Space key', () => {
      const buttonClickedSpy = jest.spyOn(component, 'buttonClicked')
      component.onKeyUp(({ key: KeyboardEventKey.Space }) as KeyboardEvent);
      expect(buttonClickedSpy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
