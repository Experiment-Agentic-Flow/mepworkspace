/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueNumberBoxOptionsLineComponent } from './sysque-number-box-options-line.component';
import { SysqueNumberBoxVM } from '../../models/sysque-number-box-vm';

describe('SysqueNumberBoxOptionsLineComponent', () => {
  let component: SysqueNumberBoxOptionsLineComponent;
  let fixture: ComponentFixture<SysqueNumberBoxOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueNumberBoxOptionsLineComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueNumberBoxOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create items for numberBoxItems in ngOnInit', () => {
    component.numberBoxItems = [
      {label: 'title1', value: 100, isMetric: false},
      {label: 'title2', value: 200, isMetric: true}
    ] as SysqueNumberBoxVM[];
    component.ngOnInit();
    expect(component.items.length).toBe(2);
    expect(component.items[0]).toEqual({label: 'title1', value: 100, isMetric: false, unit:'0#.#####"'});
    expect(component.items[1]).toEqual({label: 'title2', value: 200, isMetric: true, unit:'0#.#####mm'});
  });

  it('should create items for numberBoxItems in ngOnInit', () => {
    component.numberBoxItems = [
      {label: 'title1', value: 100, isAngle: true},
    ] as SysqueNumberBoxVM[];
    component.ngOnInit();
    expect(component.items.length).toBe(1);
    expect(component.items[0]).toEqual({label: 'title1', value: 100, isAngle: true, unit:'0#°'});
  });
  
  it('should update value and emit event when onValueChanged is called', () => {
    component.numberBoxItems = [
      {label: 'title1', value: 100, isMetric: false},
      {label: 'title2', value: 200, isMetric: true}
    ] as SysqueNumberBoxVM[];
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(1, 'title1');
    expect(component.valueChanged.emit).toHaveBeenCalledWith({value: 1, label: 'title1'});
  });

});
