import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { IconButtonComponent } from "./icon-button.component"
import { BaseButton } from "../base-button";
import { KeyboardEventKey } from '../../common/keyboard';

describe(IconButtonComponent.name, () => {
  let component: IconButtonComponent;
  let fixture: ComponentFixture<IconButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [IconButtonComponent]
    })
    .overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IconButtonComponent);
    component = fixture.componentInstance;
    component.id = "ib";
    component.icon = "navigation:settings";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Button`, `${component.id}Svg`]);
  });

  it('can click', () => {
    expect(component.pressed).toBeFalsy();
    component.buttonClicked();
    fixture.detectChanges();
    expect(component.pressed).toBeTruthy();

    component.pressedCircle = true;
    component.buttonClicked();
    expect(component.focusing).toBeTruthy();
    expect(component.pressedSquare).toBeTruthy();

    component.pressedCircle = false;
    component.buttonClicked();
    expect(component.focusing).toBeFalsy();
    
    component.pressedSquare = true;
    component.buttonClicked();
    expect(component.focusing).toBeFalsy();
  });

  it('buttonClicked', () => {
    expect(component.pressed).toBeFalsy();
    component.disabled = false;
    component.pressedColor = 'black';
    component.pressedIcon = 'test'
    component.buttonClicked();
    fixture.detectChanges();
    expect(component.pressed).toBeTruthy();
  });

  it('buttonClicked() if disabled= true', () => {
    expect(component.pressed).toBeFalsy();
    component.disabled = true;
    component.buttonClicked();
    fixture.detectChanges();
    expect(component.pressed).toBeFalsy();
  });

  it('onFocusOut', () => {
    component.pressedCircle = false;
    component.pressed = false;
    component.onFocusOut();
    fixture.detectChanges();
    expect(component.focusing).toBeFalsy();

    component.pressedCircle = true;
    component.pressed = true;
    component.onFocusOut();
    fixture.detectChanges();
    expect(component.focusing).toBeFalsy();
  });

  it('onFocus', () => {
    component.pressedCircle = false;
    component.pressed = false;
    component.onFocus();
    fixture.detectChanges();
    expect(component.focusing).toBeTruthy();
  });
  it('onFocus() else part', () => {
    component.pressedCircle = true;
    component.pressed = true;
    component.onFocus();
    fixture.detectChanges();
    expect(component.focusing).toBeFalsy();
  });

  it('onMouseOver', () => {
    component.pressedCircle = false;
    component.pressed = false;
    component.onMouseOver();
    fixture.detectChanges();
    expect(component.hovering).toBeTruthy();
  });

  it('onMouseOver else part', () => {
    component.pressedCircle = true;
    component.pressed = true;
    component.onMouseOver();
    fixture.detectChanges();
    expect(component.hovering).toBeFalsy();
  });

  it('onMouseLeave', () => {
    component.pressedCircle = false;
    component.pressed = false;
    component.onMouseLeave();
    fixture.detectChanges();
    expect(component.hovering).toBeFalsy();

    component.pressedCircle = true;
    component.pressed = true;
    component.onMouseLeave();
    fixture.detectChanges();
    expect(component.hovering).toBeFalsy();
  });

  it('ngOnInit', () => {
    component.pressedIcon = 'left';
    component.pressed = true;
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.showIcon).toBe('left');
  });


  it('onKeyUp', () => {
    BaseButton.prototype.buttonClicked = jasmine.createSpy('buttonClicked');
    component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(BaseButton.prototype.buttonClicked).toHaveBeenCalled();

    component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
    fixture.detectChanges();
    expect(BaseButton.prototype.buttonClicked).toHaveBeenCalled();
  });

  it('should check onkeypress', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    event = { key: KeyboardEventKey.Tab, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });
});
