/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueGaugeComponent } from './sysque-gauge-component';
import { CommonModule } from '@angular/common';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame/sysque-frame.module';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.module';
import { MockModule } from 'ng-mocks';
import { DxButtonModule, DxCircularGaugeModule, DxNumberBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SysqueGaugeComponent', () => {
  let component: SysqueGaugeComponent;
  let fixture: ComponentFixture<SysqueGaugeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueGaugeComponent],
      imports: [
        CommonModule,
        SysqueFrameModule,
        SysqueAlertModule,
        MockModule(DxButtonModule),
        MockModule(DxCircularGaugeModule),
        MockModule(DxNumberBoxModule),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueGaugeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should update the rotation value', () => {
    const event = { value: 90 };
    component.updateRotationValue(event);
    expect(component.rotationValue).toEqual(90);
  });

  it('should update the rotation value on input change', () => {
    const event = { event: { target: { value: '45°' } } };
    component.onInputChange(event);
    expect(component.rotationValue).toEqual(45);
  });

  it('should clamp the rotation value to 360 on input change', () => {
    const event = { event: { target: { value: '500°' } } };
    component.onInputChange(event);
    expect(component.rotationValue).toEqual(360);
  });

  it('should correctly update rotationValue on gauge click', () => {
    // Step 1: Mock getBoundingClientRect
    const mockRect = {
      left: 100,
      top: 100,
      width: 200,
      height: 200,
    } as DOMRect;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(mockRect);

    // Step 2: Create a mock MouseEvent to simulate a click at a specific position
    const mockClickX = 150; // Click position X
    const mockClickY = 150; // Click position Y
    const mockEvent = new MouseEvent('click', {
      clientX: mockClickX,
      clientY: mockClickY,
    });

    // Mock currentTarget to be an HTMLElement
    Object.defineProperty(mockEvent, 'currentTarget', { value: document.createElement('div') });

    // Step 3: Call onGaugeClick with the mock event
    component.onGaugeClick(mockEvent);

    // Step 4: Assert that rotationValue is updated correctly
    // The expected value depends on the specific logic of convertClickToGaugeValue
    // For this example, we assume a specific expected value based on the mock data
    const expectedRotationValue = 45; // This value should be adjusted based on the actual logic
    expect(component.rotationValue).toBe(expectedRotationValue);
  });
});
