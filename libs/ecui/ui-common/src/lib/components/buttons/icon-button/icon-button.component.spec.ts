import { SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

import { KeyboardEventKey } from '../../common/keyboard';
import { BaseButton } from '../base-button';
import { IconButtonComponent } from './icon-button.component';
import { TestHelper } from '../../../test-helper';

describe(IconButtonComponent.name, () => {
  let component: IconButtonComponent;
  let fixture: ComponentFixture<IconButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconButtonComponent, RouterTestingModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(IconButtonComponent);
    component = fixture.componentInstance;
    component.id = 'ib';
    component.icon = 'navigation:settings';
    component.disabled = false;
    component.pressed = false;
    component.clickCount = 0;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create and render required elements when initialized', () => {
      expect(component).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`${component.id}Button`, `${component.id}IconDiv`])).toEqual([]);
    });
  });

  describe('tooltipPosition', () => {
    it('should default to bottom when no input is provided', () => {
      expect(component.tooltipPosition()).toBe('bottom');
    });

    it('should reflect custom value when tooltipPosition input is set', () => {
      fixture.componentRef.setInput('tooltipPosition', 'left');
      fixture.detectChanges();

      expect(component.tooltipPosition()).toBe('left');
    });
  });

  describe('buttonClicked', () => {
    it('should not increment clickCount when button is disabled', () => {
      component.disabled = true;
      component.clickCount = 0;

      component.buttonClicked(new MouseEvent('click'));

      expect(component.clickCount).toBe(0);
    });

    it('should increment clickCount when button is enabled', () => {
      component.disabled = false;
      component.clickCount = 0;

      component.buttonClicked(new MouseEvent('click'));

      expect(component.clickCount).toBe(1);
    });
  });

  describe('setRenderState', () => {
    it('should set basic render state values when called with default inputs', () => {
      component.setRenderState();

      expect(component.state.iconColor).toBe(component.defaultColor);
      expect(component.state.showHighlight).toBe(false);
      expect(component.state.title).toBe(component.title);
      expect(component.state.isSvgIcon).toBe(component.isSvgIcon);
      expect(component.state.disabled).toBe(component.disabled);
    });

    it('should use explicit iconColor when iconColor input is provided', () => {
      component.iconColor = 'blue';

      component.setRenderState();

      expect(component.state.iconColor).toBe('blue');
    });

    it('should use default pressed color when button is pressed and no pressedColor is provided', () => {
      component.pressed = true;

      component.setRenderState();

      expect(component.state.iconColor).toBe(component.defaultPressedColor);
    });

    it('should use pressedColor when button is pressed and pressedColor is provided', () => {
      component.pressed = true;
      component.pressedColor = 'red';

      component.setRenderState();

      expect(component.state.iconColor).toBe('red');
    });

    it('should use pressedTitle when button is pressed and pressedTitle is provided', () => {
      component.pressed = true;
      component.pressedTitle = 'hello';

      component.setRenderState();

      expect(component.state.title).toBe('hello');
    });

    it('should use pressedIcon when button is pressed and pressedIcon is provided', () => {
      component.pressed = true;
      component.pressedIcon = 'yes';

      component.setRenderState();

      expect(component.state.iconName).toBe('yes');
    });

    it('should use default disabled color when button is disabled and no disabledColor is provided', () => {
      component.disabled = true;
      component.disabledColor = undefined;

      component.setRenderState();

      expect(component.state.iconColor).toBe(component.defaultDisabledColor);
    });

    it('should use provided disabledColor when button is disabled and disabledColor is provided', () => {
      component.disabled = true;
      component.disabledColor = '#006638';

      component.setRenderState();

      expect(component.state.iconColor).toBe(component.disabledColor);
    });

    it('should set circle highlight class and focus color when focused and isCircular is true', () => {
      component.focused = true;
      component.isCircular = true;

      component.setRenderState();

      expect(component.state.showHighlight).toBe(true);
      expect(component.state.highlightClass).toBe(component.highlightCircleClass);
      expect(component.state.highlightColor).toBe(component.defaultFocusBkgdColor);
      expect(component.state.highlightOpacity).toBe(component.defaultFocusOpacity);
    });

    it('should set square highlight class when focused and isCircular is false', () => {
      component.focused = true;
      component.isCircular = false;

      component.setRenderState();

      expect(component.state.showHighlight).toBe(true);
      expect(component.state.highlightClass).toBe(component.highlightSquareClass);
    });

    it('should set hover highlight color and opacity when hovering', () => {
      component.hovering = true;

      component.setRenderState();

      expect(component.state.showHighlight).toBe(true);
      expect(component.state.highlightColor).toBe(component.defaultHoverBkgdColor);
      expect(component.state.highlightOpacity).toBe(component.defaultHoverOpacity);
    });

    it('should set pressed highlight color and opacity when button is pressed', () => {
      component.pressed = true;

      component.setRenderState();

      expect(component.state.showHighlight).toBe(true);
      expect(component.state.highlightColor).toBe(component.defaultPressedBkgdColor);
      expect(component.state.highlightOpacity).toBe(component.defaultPressedOpacity);
    });

    it('should not show highlight when button is disabled even if pressed or hovering', () => {
      component.disabled = true;
      component.pressed = true;
      component.hovering = true;

      component.setRenderState();

      expect(component.state.showHighlight).toBe(false);
    });
  });

  describe('onFocusOut', () => {
    it('should set focused to false when button was focused', () => {
      component.focused = true;

      component.onFocusOut();

      expect(component.focused).toBe(false);
    });

    it('should keep focused as false when button was already not focused', () => {
      component.focused = false;

      component.onFocusOut();

      expect(component.focused).toBe(false);
    });
  });

  describe('onFocus', () => {
    it('should set focused to true when button receives focus', () => {
      component.focused = false;

      component.onFocus();

      expect(component.focused).toBe(true);
    });

    it('should keep focused as true when button was already focused', () => {
      component.focused = true;

      component.onFocus();

      expect(component.focused).toBe(true);
    });
  });

  describe('onMouseOver', () => {
    it('should set hovering to true when button is enabled', () => {
      component.disabled = false;
      component.hovering = false;

      component.onMouseOver();

      expect(component.hovering).toBe(true);
    });

    it('should not set hovering when button is disabled', () => {
      component.disabled = true;
      component.hovering = false;

      component.onMouseOver();

      expect(component.hovering).toBe(false);
    });
  });

  describe('onMouseLeave', () => {
    it('should set hovering to false when button is enabled', () => {
      component.disabled = false;
      component.hovering = true;

      component.onMouseLeave();

      expect(component.hovering).toBe(false);
    });

    it('should not change hovering when button is disabled', () => {
      component.disabled = true;
      component.hovering = true;

      component.onMouseLeave();

      expect(component.hovering).toBe(true);
    });
  });

  describe('onKeyUpItem', () => {
    it('should trigger buttonClicked for Enter and Space keys but not for other keys', () => {
      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      const eventSpace = { key: KeyboardEventKey.Space } as KeyboardEvent;
      const eventTab = { key: KeyboardEventKey.Tab } as KeyboardEvent;

      component.clickCount = 0;
      component.onKeyUpItem(eventEnter, '');
      component.onKeyUpItem(eventSpace, '');
      component.onKeyUpItem(eventTab, '');

      expect(component.clickCount).toBe(2);
    });
  });

  describe('ngOnChanges', () => {
    it('should not call setRenderState when changes is undefined or has no keys', () => {
      const spy = jest.spyOn(component, 'setRenderState');

      component.ngOnChanges(undefined);
      component.ngOnChanges({});

      expect(spy).not.toHaveBeenCalled();
    });

    it('should call setRenderState when pressed input changes', () => {
      const spy = jest.spyOn(component, 'setRenderState');
      const pressedKey = FieldPath.nameof<IconButtonComponent>('pressed');
      const changes: SimpleChanges = {
        [pressedKey]: new SimpleChange(false, true, false),
      };

      component.ngOnChanges(changes);

      expect(spy).toHaveBeenCalled();
    });

    it('should clear focused and hovering when button becomes disabled', () => {
      component.focused = true;
      component.hovering = true;
      const disabledKey = FieldPath.nameof<IconButtonComponent>('disabled');
      const changes: SimpleChanges = {
        [disabledKey]: new SimpleChange(false, true, false),
      };

      component.ngOnChanges(changes);

      expect(component.focused).toBe(false);
      expect(component.hovering).toBe(false);
    });

    it('should not clear focused when disabled changes from true to false', () => {
      component.focused = true;
      const disabledKey = FieldPath.nameof<IconButtonComponent>('disabled');
      const changes: SimpleChanges = {
        [disabledKey]: new SimpleChange(true, false, false),
      };

      component.ngOnChanges(changes);

      expect(component.focused).toBe(true);
    });
  });

  describe('onKeyUp', () => {
    it('should call BaseButton.buttonClicked for Enter and Space but not for other keys', () => {
      const spy = jest.spyOn(BaseButton.prototype, 'buttonClicked');

      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);

      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  describe('onKeyPress', () => {
    it('should prevent default and stop propagation when Space key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');

      component.onKeyPress(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should prevent default and stop propagation when Enter key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');

      component.onKeyPress(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should not prevent default or stop propagation when Tab key is pressed', () => {
      const event = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');

      component.onKeyPress(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
    });
  });
});
