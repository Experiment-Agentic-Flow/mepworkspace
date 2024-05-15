/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RotateSegmentComponent } from './rotate-segment.component';
import { DxButtonModule, DxNumberBoxModule } from 'devextreme-angular';
import { RotationDirection } from '../models/rotation-direction';

describe('RotateSegmentComponent', () => {
  let component: RotateSegmentComponent;
  let fixture: ComponentFixture<RotateSegmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RotateSegmentComponent],
      imports: [DxNumberBoxModule, DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(RotateSegmentComponent);
    component = fixture.componentInstance;
    component.emitRotationValue = jest.fn();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should updateRotationValue', () => {
    component.updateRotationValue({ value: 5 });
    expect(component.rotationValue).toBe(5);
  });

  it('should call emitRotationValue with the rotationValue and direction when emitRotationCommand is called', () => {
    const direction = RotationDirection.Left;
    component.emitRotationCommand(direction);
    expect(component.emitRotationValue).toHaveBeenCalledWith(90, direction);
  });
});
