/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AlertComponent } from './alert.component';
import { AlertStatus, IAlert } from './alert-types';
import { CommonModule } from '@angular/common';

describe('AlertComponent', () => {
  let component: AlertComponent;
  let fixture: ComponentFixture<AlertComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AlertComponent],
      imports: [CommonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    });

    fixture = TestBed.createComponent(AlertComponent);
    component = fixture.componentInstance;
  });

  describe('alertClass', () => {
    it('should return alert-error class when alert type is Error', () => {
      component.alert = { type: AlertStatus.Error } as IAlert;
      expect(component.alertClass['alert-error']).toBe(true);
      expect(component.alertClass['alert-warning']).toBe(false);
      expect(component.alertClass['alert-info']).toBe(false);
      expect(component.alertClass['alert-success']).toBe(false);
    });

    it('should return alert-warning class when alert type is Warning', () => {
      component.alert = { type: AlertStatus.Warning } as IAlert;
      expect(component.alertClass['alert-warning']).toBe(true);
      expect(component.alertClass['alert-error']).toBe(false);
      expect(component.alertClass['alert-info']).toBe(false);
      expect(component.alertClass['alert-success']).toBe(false);
    });

    it('should return alert-info class when alert type is Info', () => {
      component.alert = { type: AlertStatus.Info } as IAlert;
      expect(component.alertClass['alert-info']).toBe(true);
      expect(component.alertClass['alert-error']).toBe(false);
      expect(component.alertClass['alert-warning']).toBe(false);
      expect(component.alertClass['alert-success']).toBe(false);
    });

    it('should return alert-success class when alert type is Success', () => {
      component.alert = { type: AlertStatus.Success } as IAlert;
      expect(component.alertClass['alert-success']).toBe(true);
      expect(component.alertClass['alert-error']).toBe(false);
      expect(component.alertClass['alert-warning']).toBe(false);
      expect(component.alertClass['alert-info']).toBe(false);
    });
  });

  describe('title', () => {
    it('should return the provided title', () => {
      const alertTitle = 'Custom Title';
      component.alert = { title: alertTitle } as IAlert;
      expect(component.title).toBe(alertTitle);
    });

    it('should return "Error" when title is empty and type is Error', () => {
      component.alert = { title: '', type: AlertStatus.Error } as IAlert;
      expect(component.title).toBe('Error');
    });

    it('should return "Warning" when title is empty and type is Warning', () => {
      component.alert = { title: '', type: AlertStatus.Warning } as IAlert;
      expect(component.title).toBe('Warning');
    });

    it('should return "Information" when title is empty and type is Info', () => {
      component.alert = { title: '', type: AlertStatus.Info } as IAlert;
      expect(component.title).toBe('Information');
    });

    it('should return "Success" when title is empty and type is Success', () => {
      component.alert = { title: '', type: AlertStatus.Success } as IAlert;
      expect(component.title).toBe('Success');
    });

    it('should return "Alert" when title is empty and type is undefined', () => {
      component.alert = { title: '', type: undefined } as IAlert;
      expect(component.title).toBe('Alert');
    });
  });

  describe('message', () => {
    it('should return the provided message', () => {
      const alertMessage = 'Custom Message';
      component.alert = { message: alertMessage } as IAlert;
      expect(component.message).toBe(alertMessage);
    });
  });

  describe('icon', () => {
    it('should return "cancel_circle" when alert type is Error', () => {
      component.alert = { type: AlertStatus.Error } as IAlert;
      expect(component.icon).toBe('cancel_circle');
    });

    it('should return "warning" when alert type is Warning', () => {
      component.alert = { type: AlertStatus.Warning } as IAlert;
      expect(component.icon).toBe('warning');
    });

    it('should return "info" when alert type is Info', () => {
      component.alert = { type: AlertStatus.Info } as IAlert;
      expect(component.icon).toBe('info');
    });

    it('should return "check_circle" when alert type is Success', () => {
      component.alert = { type: AlertStatus.Success } as IAlert;
      expect(component.icon).toBe('check_circle');
    });

    it('should return "info" by default when alert type is undefined', () => {
      component.alert = { type: undefined } as IAlert;
      expect(component.icon).toBe('info');
    });
  });

  describe('isCloseButtonVisible', () => {
    it('should return true when alert is dismissable', () => {
      component.alert = { isDismissable: true } as IAlert;
      expect(component.isCloseButtonVisible).toBe(true);
    });

    it('should return false when alert is not dismissable', () => {
      component.alert = { isDismissable: false } as IAlert;
      expect(component.isCloseButtonVisible).toBe(false);
    });

    it('should return false when isDismissable is undefined', () => {
      component.alert = { isDismissable: undefined } as IAlert;
      expect(component.isCloseButtonVisible).toBe(false);
    });
  });

  describe('hideAlert', () => {
    it('should have hideAlert method defined', () => {
      expect(component.hideAlert).toBeDefined();
      // nu e implementat inca
    });

    it('should emit alertClosed event when hideAlert() is called', () => {
      // Arrange
      const spy = jest.spyOn(component.alertClosed, 'emit');
  
      // Act
      component.hideAlert();
  
      // Assert
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('hasMaxHeight', () => {
    it('should return true if maxHeight is defined', () => {
      // Arrange
      component.alert = {
        type: AlertStatus.Info,
        message: 'This is an info alert',
        maxHeight: "300px" // maxHeight is defined
      };

      // Act
      const result = component.hasMaxHeight;

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if maxHeight is not defined', () => {
      // Arrange
      component.alert = {
        type: AlertStatus.Warning,
        message: 'This is a warning alert'
        // maxHeight is not defined
      };

      // Act
      const result = component.hasMaxHeight;

      // Assert
      expect(result).toBe(false);
    });
  });

});

