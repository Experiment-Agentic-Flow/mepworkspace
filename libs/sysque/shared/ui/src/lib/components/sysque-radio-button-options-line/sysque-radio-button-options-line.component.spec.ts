/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueRadioButtonOptionsLineComponent } from './sysque-radio-button-options-line.component';
import { SysqueRadioButtonVM } from '../../models/sysque-radio-button-vm';

describe('SysqueRadiobuttonOptionsLineComponent', () => {
  let component: SysqueRadioButtonOptionsLineComponent;
  let fixture: ComponentFixture<SysqueRadioButtonOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueRadioButtonOptionsLineComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueRadioButtonOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create items for numberBoxItems in ngOnInit', () => {
    component.radioGroupItems = [
      {label: 'title1', isChecked: false},
      {label: 'title2', isChecked: true}
    ] as SysqueRadioButtonVM[];
    component.ngOnInit();
    expect(component.items.length).toBe(2);
    expect(component.items[0]).toEqual('title1');
    expect(component.items[1]).toEqual('title2');
  });

  it('should update value and emit event when onValueChanged is called', () => {
    component.radioGroupItems = [
      {label: 'title1', isChecked: false},
      {label: 'title2', isChecked: true}
    ] as SysqueRadioButtonVM[];
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(component.radioGroupItems[0]);
    expect(component.valueChanged.emit).toHaveBeenCalledWith({label: 'title1', isChecked: false});
  });
});
