/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CreateServiceTypeComponent } from './create-service-type.component';
import { CreateServiceTypeDialogConfig } from './types';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AngularDraggableDirective } from 'angular2-draggable';
import { MockComponent, MockDirective } from 'ng-mocks';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';

describe('CreateServiceTypeComponent', () => {
  let component: CreateServiceTypeComponent;
  let fixture: ComponentFixture<CreateServiceTypeComponent>;
  let mockConfig: CreateServiceTypeDialogConfig;

  beforeEach(async () => {
    mockConfig = {
      serviceTypeName: 'ServiceType',
      serviceTypes: ['ServiceType'],
      apply: jest.fn(),
      close: jest.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [
        CreateServiceTypeComponent,
        MockDirective(AngularDraggableDirective),
        MockComponent(AlertComponent),
      ],
      imports: [CommonModule, FormsModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateServiceTypeComponent);
    component = fixture.componentInstance;
    component.config = mockConfig;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call ngOnInit', () => {
    //Arrange
    component.config.serviceTypeName = 'ServiceType';

    // Act
    component.ngOnInit();

    // Assert
    expect(component.currentServiceType).toBe('ServiceType');
  });
  it('should call applyChanges', () => {
    // Arrange
    jest.spyOn(component, 'validateServiceTypeName').mockReturnValue(true);
    component.currentServiceType = 'ServiceType';
    // Act
    component.applyChanges();

    // Assert
    expect(component.config.serviceTypeName).toBe('ServiceType');
  });

  it('should call validateServiceTypeName with empty current service type', () => {
    // Arrange
    component.currentServiceType = '';

    // Act
    component.applyChanges();

    // Assert
    expect(component.validateServiceTypeName()).toBe(false);
    expect(component.warningMessage).toBe('Service type name cannot be empty.');
  });

  it('should call validateServiceTypeName with invalid current service type', () => {
    // Arrange
    component.currentServiceType = '123';

    // Act
    component.applyChanges();

    // Assert
    expect(component.validateServiceTypeName()).toBe(false);
    expect(component.warningMessage).toBe('Name must start with alphabet.');
  });

  it('should call validateServiceTypeName with existing service type', () => {
    // Arrange
    component.currentServiceType = 'ServiceType';

    // Act
    component.applyChanges();

    // Assert
    expect(component.validateServiceTypeName()).toBe(false);
    expect(component.warningMessage).toBe('Service type name already exists.');
  });

  it(' should call discardChanges', () => {
    // Arrange
    component.currentServiceType = 'ServiceType';

    // Act
    component.discardChanges();

    // Assert
    expect(component.currentServiceType).toBe('ServiceType');
  });

  it('should call closeDialog', () => {
    // Act
    component.closeDialog();

    // Assert
    expect(component.config.close).toHaveBeenCalled();
  });

  it('should reset warningMessage and call setDialogDimensions with correct parameters on onAlertCloseButtonClick', () => {
    // Arrange
    component.warningMessage = 'Test Warning';

    // Act
    component.hideAlert();

    // Assert
    expect(component.warningMessage).toBe('');
  });
});
