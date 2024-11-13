/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueSelectColorComponent } from './sysque-select-color.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { CommonModule } from '@angular/common';

describe('SysqueSelectBoxComponent', () => {
  let component: SysqueSelectColorComponent;
  let fixture: ComponentFixture<SysqueSelectColorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSelectColorComponent],
      imports: [ CommonModule, MockModule(DxSelectBoxModule)]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSelectColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).lastCalledWith(null);
  });
});
