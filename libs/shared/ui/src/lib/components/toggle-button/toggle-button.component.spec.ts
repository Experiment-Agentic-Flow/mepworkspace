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
    spyOn(component.toggleClicked, 'emit');

    const toggle = fixture.debugElement.query(By.directive(DxSwitchComponent)).injector.get(DxSwitchComponent);
    toggle.onValueChanged.emit({ value: false });
    fixture.detectChanges();

    expect(component.toggleClicked.emit).toHaveBeenCalledWith(false);
  });
});
