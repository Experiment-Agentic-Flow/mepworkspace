/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftSegmentComponent } from './shift-segment.component';
import { DxButtonModule } from 'devextreme-angular';

describe('ShiftSegmentComponent', () => {
  let component: ShiftSegmentComponent;
  let fixture: ComponentFixture<ShiftSegmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShiftSegmentComponent],
      imports: [DxButtonModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShiftSegmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call emitShiftValue with the shiftDirection when emitShiftCommand is called', () => {
    const shiftDirection = 'Left';
    const spy = jest.spyOn(component.emitShiftValue, 'emit');
    component.emitShiftCommand(shiftDirection);
    expect(spy).toHaveBeenCalledWith(shiftDirection);
  });
});
