/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RotateElementComponent } from './rotate-element.component';
import { DxButtonComponent, DxNumberBoxComponent } from 'devextreme-angular';
import { RotateElementDirection } from '../models/rotate-element-direction';
import { MockComponent } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('RotateSegmentComponent', () => {
  let component: RotateElementComponent;
  let fixture: ComponentFixture<RotateElementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RotateElementComponent, MockComponent(DxButtonComponent), MockComponent(DxNumberBoxComponent)],
      imports: [CommonModule],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RotateElementComponent);
    component = fixture.componentInstance;
    component.emitRotationAction = jest.fn();
    component.emitRotationValueChanged = jest.fn();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should updateRotationValue', () => {
    // Act
    component.updateRotationValue({ value: 5 });

    // Assert
    expect(component.rotationValue).toBe(5);
    expect(component.emitRotationValueChanged).toHaveBeenCalledWith(5);
  });

  it('should call emitRotationValue with the rotationValue and direction when emitRotationCommand is called', () => {
    // Arrange
    const direction = RotateElementDirection.Left;

    // Act
    component.emitRotationCommand(direction);

    // Assert
    expect(component.emitRotationAction).toHaveBeenCalledWith(90, direction);
  });
});
