import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { DxSwitchComponent } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/switch';
import { MockComponent } from 'ng-mocks';
import { ToggleButtonComponent } from './toggle-button.component';

describe('ToggleButtonComponent', () => {
  let component: ToggleButtonComponent;
  let fixture: ComponentFixture<ToggleButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ToggleButtonComponent, MockComponent(DxSwitchComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ToggleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should call switchValueChanged when toggle value is changed', () => {
    const fixture = TestBed.createComponent(ToggleButtonComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    jest.spyOn(component.valueChanged, 'emit');

    const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);
    const e = { value: false, component: null, element: null } as ValueChangedEvent;
    toggle.onValueChanged.emit(e);
    fixture.detectChanges();

    expect(component.valueChanged.emit).toHaveBeenCalledWith(e);
  });

  it('should emit toggleClick when the toggle is clicked', () => {
    const fixture = TestBed.createComponent(ToggleButtonComponent);
    const component = fixture.componentInstance;
    jest.spyOn(component.toggleClick, 'emit');

    component.onClick({ id: '123' });

    expect(component.toggleClick.emit).toHaveBeenCalledWith({ id: '123' });
  });

  [
    { isDisabled: true, text: 'disabled' },
    { isDisabled: false, text: 'enabled' },
  ].forEach((testCase) => {
    it(`dx-switch should be ${testCase.text} if isDisabled is ${testCase.isDisabled}`, () => {
      const fixture = TestBed.createComponent(ToggleButtonComponent);
      const component = fixture.componentInstance;
      component.isDisabled = testCase.isDisabled;
      fixture.detectChanges();

      const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);

      expect(toggle.disabled).toEqual(testCase.isDisabled);
    });
  });

  [
    { value: true, text: 'ON' },
    { value: false, text: 'OFF' },
  ].forEach((testCase) => {
    it(`dx-switch should be ${testCase.text} if value is ${testCase.value}`, () => {
      const fixture = TestBed.createComponent(ToggleButtonComponent);
      const component = fixture.componentInstance;
      component.value = testCase.value;
      fixture.detectChanges();

      const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);

      expect(toggle.value).toEqual(testCase.value);
    });
  });
});
