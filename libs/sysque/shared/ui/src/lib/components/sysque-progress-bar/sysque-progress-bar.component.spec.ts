/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueProgressBarComponent } from './sysque-progress-bar.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxProgressBarComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueProgressBarComponent', () => {
  let component: SysqueProgressBarComponent;
  let fixture: ComponentFixture<SysqueProgressBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueProgressBarComponent, MockComponent(DxProgressBarComponent)],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueProgressBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have no actionName by default', () => {
    expect(component.actionName).toBeUndefined();
  });
  
  it('should have no actionText by default', () => {
    expect(component.actionText).toBeUndefined();
  });
  
  it('should have no value by default', () => {
    expect(component.value).toBeUndefined();
  });
  
  it('should be able to set actionName', () => {
    const actionName = 'Test Action Name';
    component.actionName = actionName;
    expect(component.actionName).toEqual(actionName);
  });
  
  it('should be able to set actionText', () => {
    const actionText = 'Test Action Text';
    component.actionText = actionText;
    expect(component.actionText).toEqual(actionText);
  });
  
  it('should be able to set value', () => {
    const value = 'Test Value';
    component.value = value;
    expect(component.value).toEqual(value);
  });
  
  it('should return an empty string when format is called', () => {
    expect(component.format()).toEqual('');
  });

});