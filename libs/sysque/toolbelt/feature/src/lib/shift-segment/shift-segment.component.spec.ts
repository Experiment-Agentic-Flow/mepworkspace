/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ShiftSegmentComponent } from './shift-segment.component';
import { DxButtonComponent } from 'devextreme-angular';
import { ShiftElementDirections } from '../../../../../shared/ui/src/lib/enums/shift-segment-directions';
import { MockComponent } from 'ng-mocks';
import { CommonModule } from '@angular/common';

describe('ShiftSegmentComponent', () => {
  let component: ShiftSegmentComponent;
  let fixture: ComponentFixture<ShiftSegmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShiftSegmentComponent, MockComponent(DxButtonComponent)],
      imports: [CommonModule],
      providers: [
        provideZoneChangeDetection()
      ]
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
    const spy = jest.spyOn(component.emitShiftValue, 'emit');
    component.emitShiftCommand(ShiftElementDirections.MoveLeftEnd);
    expect(spy).toHaveBeenCalledWith(ShiftElementDirections.MoveLeftEnd);
  });
});
