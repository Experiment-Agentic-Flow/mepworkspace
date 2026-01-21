/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownServiceTypeComponent } from './sysque-dropdown-service-type.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { SysqueSelectBoxComponent } from '../sysque-select-box';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueDropdownServiceTypeComponent', () => {
  let component: SysqueDropdownServiceTypeComponent;
  let fixture: ComponentFixture<SysqueDropdownServiceTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownServiceTypeComponent, MockComponent(SysqueSelectBoxComponent)],
      imports: [ CommonModule ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueDropdownServiceTypeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getMaxContentWidth on ngOnInit', () => {
    //Arrange
    const mockData = ['item1', 'item2'];
    component.data = mockData;

    //Act
    component.ngOnInit();

    //Assert
    expect(component.calculatedWidth).toBe('30');
  });

  it('should emit openContextMenu event when the button is clicked', () => {
    // Arrange
    const item = 'test';

    jest.spyOn(component.openContextMenu, 'emit');

    // Act
    component.handleContextMenu(item);

    // Assert
    expect(component.openContextMenu.emit).toHaveBeenCalled();
  });

  it('should emit onValueChanged event when the value is changed', () => {
    jest.spyOn(component.valueChanged, 'emit');
    component.data = ["test"];
    component.onValueChanged("test");
    expect(component.valueChanged.emit).toHaveBeenCalledWith("test");
  });

});
