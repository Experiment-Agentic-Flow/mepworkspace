import { SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { FieldPath } from "@hcworkspace/ecui/utils-common";

import { KeyboardEventKey } from '../../common/keyboard';
import { BaseButton } from "../base-button";
import { IconButtonComponent } from "./icon-button.component";
import { TestHelper } from "../../../test-helper";

describe(IconButtonComponent.name, () => {
  let component: IconButtonComponent;
  let fixture: ComponentFixture<IconButtonComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [IconButtonComponent, RouterTestingModule],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IconButtonComponent);
    component = fixture.componentInstance;
    component.id = "ib";
    component.icon = "navigation:settings";
    component.disabled = false;
    component.pressed = false;
    component.clickCount = 0;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    expect(helper.mustHaveIds([`${component.id}Button`, `${component.id}IconDiv`])).toEqual([]);
  });

  it('tooltipPosition should default to bottom', () => {
    expect(component.tooltipPosition()).toBe('bottom');
  });

  it('tooltipPosition should accept custom value', () => {
    fixture.componentRef.setInput('tooltipPosition', 'left');
    fixture.detectChanges();

    expect(component.tooltipPosition()).toBe('left');
  });

  it('buttonClicked', () => {
    expect(component.pressed).toBeFalsy();
    component.clickCount = 0;
    component.disabled = true;
    component.buttonClicked();
    fixture.detectChanges();
    expect(component.clickCount).toBe(0);

    component.disabled = false;
    component.clickCount = 0;
    component.buttonClicked();
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.clickCount).toBe(1);
  });

  it('setRenderState, basic', () => {
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.state.iconColor).toBe(component.defaultColor);
    expect(component.state.showHighlight).toBe(false);
    expect(component.state.title).toBe(component.title);
    expect(component.state.isSvgIcon).toBe(component.isSvgIcon);
    expect(component.state.disabled).toBe(component.disabled);
  });

  it('setRenderState, iconColor', () => {
    component.iconColor = "blue";
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.state.iconColor).toBe("blue");
  });

  it('setRenderState, pressed', () => {
    component.pressed = true;
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.state.iconColor).toBe(component.defaultPressedColor);
  });

  it('setRenderState, pressed 2', () => {
    component.pressed = true;
    component.pressedColor = "red";
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.state.iconColor).toBe("red");
  });

  it('setRenderState, pressedTitle', () => {
    component.pressed = true;
    component.pressedTitle = "hello";
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.state.title).toBe("hello");
  });

  it('setRenderState, pressedIcon', () => {
    component.pressed = true;
    component.pressedIcon = "yes";
    //fixture.detectChanges();
    component.setRenderState();
    expect(component.state.iconName).toBe("yes");
  });

  it('setRenderState, return default disabled color when no input from parent for disabled color', () => {
    component.disabled = true;
    component.disabledColor = undefined;
    component.setRenderState();
    expect(component.state.iconColor).toBe(component.defaultDisabledColor);
  });

  it('setRenderState, return given disabled color when have an input from parent for disabled color', () => {
    component.disabled = true;
    component.disabledColor = "#006638";
    component.setRenderState();
    expect(component.state.iconColor).toBe(component.disabledColor);
  });

  it('setRenderState, isCircular', () => {
    component.focused = true;
    component.isCircular = true;  
    component.setRenderState();
    expect(component.state.highlightClass).toBe(component.highlightCircleClass);

    component.focused = true;
    component.isCircular = false;  
    component.setRenderState();
    expect(component.state.highlightClass).toBe(component.highlightSquareClass);
  });

  it('onFocusOut', () => {
    component.focused = true;
    component.onFocusOut();
    expect(component.focused).toBeFalsy();

    component.focused = false;
    component.onFocusOut();
    expect(component.focused).toBeFalsy();

  });

  it('onFocus', () => {
    component.focused = false;
    component.onFocus();
    expect(component.focused).toBeTruthy();

    component.focused = true;
    component.onFocus();
    expect(component.focused).toBeTruthy();
  });

  it('onFocusOut', () => {
    component.focused = true;
    component.onFocusOut();
    expect(component.focused).toBeFalsy();

    component.focused = false;
    component.onFocusOut();
    expect(component.focused).toBeFalsy();

  });

  it('onMouseOver', () => {
    component.hovering = false;
    component.onMouseOver();
    expect(component.hovering).toBeTruthy();

    component.hovering = true;
    component.onMouseOver();
    expect(component.hovering).toBeTruthy();

    component.hovering = false;
    component.disabled = true;
    component.onMouseOver();
    expect(component.hovering).toBeFalsy();
    
  });

  it('onMouseLeave', () => {
    component.hovering = true;
    component.onMouseLeave();
    expect(component.hovering).toBeFalsy();

    component.hovering = false;
    component.onMouseLeave();
    expect(component.hovering).toBeFalsy();

    component.hovering = true;
    component.disabled = true;
    component.onMouseLeave();
    expect(component.hovering).toBeTruthy();
    
  });

  // it('ngOnInit', () => {

  // });

  it('onKeyUpItem', () => {
    let eventEnter ={ key: KeyboardEventKey.Enter } as KeyboardEvent;
    let eventSpace ={ key: KeyboardEventKey.Space } as KeyboardEvent;
    let eventTab ={ key: KeyboardEventKey.Tab } as KeyboardEvent;

    component.clickCount = 0;
    component.onKeyUpItem(eventEnter, "");
    component.onKeyUpItem(eventSpace, "");
    component.onKeyUpItem(eventTab, "");
    expect(component.clickCount).toBe(2);
  });
  

  it('ngOnChanges', () => {
    let changes: SimpleChanges = {};
    let disabledKey = FieldPath.nameof<IconButtonComponent>("disabled");
    let pressedKey = FieldPath.nameof<IconButtonComponent>("pressed");

    component.ngOnChanges(undefined);  
    component.ngOnChanges(changes);  

    changes[pressedKey] = new SimpleChange(false, true, true);
    component.ngOnChanges(changes);  

    changes[disabledKey] = new SimpleChange(true, false, true);
    component.ngOnChanges(changes);  

    component.focused = true;
    changes[disabledKey] = new SimpleChange(false, true, true);
    component.ngOnChanges(changes);  
    expect(component.focused).toBe(false);  
  });


  it('onKeyUp', () => {
    BaseButton.prototype.buttonClicked = jest.fn();
    component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(BaseButton.prototype.buttonClicked).toHaveBeenCalled();

    component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
    fixture.detectChanges();
    expect(BaseButton.prototype.buttonClicked).toHaveBeenCalled();
  });

  it('should check onkeypress', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { key: KeyboardEventKey.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });
});
