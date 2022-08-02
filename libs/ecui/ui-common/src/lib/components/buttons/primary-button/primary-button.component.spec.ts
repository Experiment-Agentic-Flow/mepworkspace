import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { PrimaryButtonComponent } from "./primary-button.component"
import { Router } from "@angular/router";
import { TextButton } from "../text-button/text-button";
import { KeyboardEventKey } from "../../common/keyboard";

describe(PrimaryButtonComponent.name, () => {
  let component: PrimaryButtonComponent;
  let fixture: ComponentFixture<PrimaryButtonComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [PrimaryButtonComponent]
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
    fixture = TestBed.createComponent(PrimaryButtonComponent);
    component = fixture.componentInstance;
    component.id = "pb";
    fixture.detectChanges();
  });

  it('should create with default text', () => {
    expect(component).toBeTruthy();
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${component.id}Button`]);
  });

  it('should create with given text', () => {
    component.text = "Primary Button";
    fixture.detectChanges();

    expect(component.text).toBe("Primary Button");
  });

  it('should create with left char icon', () => {
    component.charIcon = "+";
    component.rightIcon = false;
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const elem = helper.getById(`${component.id}Left`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe(component.charIcon);
  });

  it('should create with right char icon', () => {
    component.charIcon = "+";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const elem = helper.getById(`${component.id}Right`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe(component.charIcon);
  });

  it('should navigate to the given router link', () => {
    component.routerLink = "libraries";
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.buttonClicked();
    expect(routerSpy).toHaveBeenCalledWith(['libraries']);
  });


  it('should call the child component method', () => {
    TextButton.prototype.buttonClicked = jasmine.createSpy('buttonClicked');
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.buttonClicked();
    expect(TextButton.prototype.buttonClicked).toHaveBeenCalled();
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('should call buttonClicked() if onKeyUp event triggered with Enter key', () => {
    const buttonClickedSpy = spyOn(component, 'buttonClicked')
    component.onKeyUp(({ key: KeyboardEventKey.Enter }) as KeyboardEvent);
    expect(buttonClickedSpy).toHaveBeenCalled();
  });

  it('should not call buttonClicked() if onKeyUp event triggered with Space key', () => {
    const buttonClickedSpy = spyOn(component, 'buttonClicked')
    component.onKeyUp(({ key: KeyboardEventKey.Space }) as KeyboardEvent);
    expect(buttonClickedSpy).not.toHaveBeenCalled();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
