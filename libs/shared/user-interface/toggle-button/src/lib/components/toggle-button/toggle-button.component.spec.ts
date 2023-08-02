import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DxSwitchComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

import { ToggleButtonComponent } from './toggle-button.component';

describe('ToggleButtonComponent', () => {
  let component: ToggleButtonComponent;
  let fixture: ComponentFixture<ToggleButtonComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [ToggleButtonComponent, MockComponent(DxSwitchComponent)],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(ToggleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchValueChanged when toggle value is changed', () => {
    const fixture = TestBed.createComponent(ToggleButtonComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    spyOn(component.valueChanged, 'emit');

    const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);
    toggle.onValueChanged.emit({ value: false, 'component': null, 'element': null });
    fixture.detectChanges();

    expect(component.valueChanged.emit).toHaveBeenCalledWith({ value: false, 'component': null, 'element': null });
  });

  it('should emit toggleClick when the toggle is clicked', () => {
    const fixture = TestBed.createComponent(ToggleButtonComponent);
    const component = fixture.componentInstance;
    spyOn(component.toggleClick, 'emit');

    component.onClick({id:"123"})

    expect(component.toggleClick.emit).toHaveBeenCalledWith({id:"123"});
  });

  [
    { isDisabled: true, text: 'disabled' },
    { isDisabled: false, text: 'enabled' },
  ].forEach((testcase) => {
    it(`dx-switch should be ${testcase.text} if isDisabled is ${testcase.isDisabled}`, () => {
      const fixture = TestBed.createComponent(ToggleButtonComponent);
      const component = fixture.componentInstance;
      component.isDisabled = testcase.isDisabled;
      fixture.detectChanges();

      const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);

      expect(toggle.disabled).toEqual(testcase.isDisabled);
    });
  });

  [
    { value: true, text: 'ON' },
    { value: false, text: 'OFF' },
  ].forEach((testcase) => {
    it(`dx-switch should be ${testcase.text} if value is ${testcase.value}`, () => {
      const fixture = TestBed.createComponent(ToggleButtonComponent);
      const component = fixture.componentInstance;
      component.value = testcase.value;
      fixture.detectChanges();

      const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);

      expect(toggle.value).toEqual(testcase.value);
    });
  });
});
