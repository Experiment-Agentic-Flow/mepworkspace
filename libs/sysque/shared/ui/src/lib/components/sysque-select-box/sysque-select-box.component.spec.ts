/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueSelectBoxComponent } from './sysque-select-box.component';
import { DxSelectBoxComponent, DxSelectBoxModule } from 'devextreme-angular';

describe('SysqueSelectBoxComponent', () => {
  let component: SysqueSelectBoxComponent;
  let fixture: ComponentFixture<SysqueSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxSelectBoxModule],
      declarations: [SysqueSelectBoxComponent, DxSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSelectBoxComponent);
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
  
  it('should close', () => {
    const spy = jest.spyOn(component.dxSelectBox.instance, 'close');
    component.onFocusOut();
    expect(spy).toHaveBeenCalled();
  });


});
