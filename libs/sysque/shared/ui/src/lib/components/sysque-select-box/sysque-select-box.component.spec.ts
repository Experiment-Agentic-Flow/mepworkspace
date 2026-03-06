/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueSelectBoxComponent } from './sysque-select-box.component';
import { DxSelectBoxComponent, DxTemplateDirective } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { MockComponent, MockDirective } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

// Mocking DxSelectBoxComponent
class MockDxSelectBoxComponent {
  instance = {
    element: () => ({
      getBoundingClientRect: () => ({ width: 500 }) // Mock width value
    })
  };
}
describe('SysqueSelectBoxComponent', () => {
  let component: SysqueSelectBoxComponent;
  let fixture: ComponentFixture<SysqueSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [SysqueSelectBoxComponent, MockComponent(DxSelectBoxComponent), MockDirective(DxTemplateDirective)],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        { provide: DxSelectBoxComponent, useClass: MockDxSelectBoxComponent },
        provideZoneChangeDetection()
      ]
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
    expect(spy).toHaveBeenLastCalledWith(null);
  });
  
  it('should close', () => {
    component.dxSelectBox = {
      instance: {
        close: jest.fn()
      }
      } as any;
    
    component.onFocusOut();
    
    expect(component.dxSelectBox.instance.close).toHaveBeenCalled();
  });

  it('should return the correct width from getSelectBoxWidth', () => {
    // Arrange: Mock the ViewChild to use the mock DxSelectBoxComponent
    component.dxSelectBox = new MockDxSelectBoxComponent() as any;

    // Act: Call the method and check the result
    const width = component.getSelectBoxWidth();

    // Assert
    expect(width).toBe(500); 
  });

  it('should return undefined if dxSelectBox or instance is not available', () => {
    // Arrange: Set dxSelectBox as undefined or without instance
    component.dxSelectBox = undefined as any;

    // Act
    const width = component.getSelectBoxWidth();

    // Assert
    expect(width).toBeUndefined();

    // Arrange: If instance is undefined
    component.dxSelectBox = { instance: undefined } as any;

    // Act
    const widthWithoutInstance = component.getSelectBoxWidth();

    // Assert
    expect(widthWithoutInstance).toBeUndefined();
  });

});
