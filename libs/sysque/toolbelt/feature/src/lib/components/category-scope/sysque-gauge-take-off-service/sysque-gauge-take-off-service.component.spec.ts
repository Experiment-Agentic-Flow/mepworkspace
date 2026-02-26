/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueGaugeTakeOffServiceComponent } from './sysque-gauge-take-off-service.component';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AngularDraggableDirective } from 'angular2-draggable';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { MockComponent, MockDirective } from 'ng-mocks';

describe('SysqueGaugeTakeOffServiceComponent', () => {
  let component: SysqueGaugeTakeOffServiceComponent;
  let fixture: ComponentFixture<SysqueGaugeTakeOffServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MockDirective(AngularDraggableDirective), MockComponent(AlertComponent)],
      imports: [CommonModule, FormsModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueGaugeTakeOffServiceComponent);

    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit inputTakeOffLength when applyChanges is called with valid takeOffLength', () => {
    jest.spyOn(component.inputTakeOffLength, 'emit');
    component.takeOffLength = 'valid length';
    component.applyChanges();
    expect(component.inputTakeOffLength.emit).toHaveBeenCalledWith('valid length');
  });

  it('should not emit inputTakeOffLength when applyChanges is called with invalid takeOffLength', () => {
    jest.spyOn(component.inputTakeOffLength, 'emit');
    component.takeOffLength = '';
    component.applyChanges();
    expect(component.inputTakeOffLength.emit).not.toHaveBeenCalled();
  });

  it('should show alert when validateServiceTypeName is called with invalid takeOffLength', () => {
    component.takeOffLength = '';
    const isValid = component.validateServiceTypeName();
    expect(isValid).toBeFalsy();
    expect(component.isAlertVisible).toBeTruthy();
    expect(component.warningMessage).toBe('Take Off length cannot be empty.');
  });

  it('should hide alert when hideAlert is called', () => {
    component.hideAlert();
    expect(component.isAlertVisible).toBeFalsy();
    expect(component.warningMessage).toBe('');
  });

  it('should emit closeWindow when closeDialog is called', () => {
    jest.spyOn(component.closeWindow, 'emit');
    component.closeDialog();
    expect(component.closeWindow.emit).toHaveBeenCalled();
  });

  it('should set dialog dimensions when showAlert is called', () => {
    component.dialog = new ElementRef(document.createElement('div'));
    component.showAlert('Test message', AlertStatus.Warning);
    expect(component.dialog.nativeElement.style.height).toBe('260px');
    expect(component.dialog.nativeElement.style.width).toBe('350px');
    expect(component.warningMessage).toBe('Test message');
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.isAlertVisible).toBeTruthy();
  });
});
