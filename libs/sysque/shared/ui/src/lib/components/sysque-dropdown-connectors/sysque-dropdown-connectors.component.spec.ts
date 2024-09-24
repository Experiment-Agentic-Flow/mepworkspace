/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownConnectorsComponent } from './sysque-dropdown-connectors.component';

describe('SysqueDropdownConnectorsComponent', () => {
  let component: SysqueDropdownConnectorsComponent;
  let fixture: ComponentFixture<SysqueDropdownConnectorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownConnectorsComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueDropdownConnectorsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should init', () => {
    component.connectors = [
      {
        label: 'C1',
        data: ['Female End1', 'Female End2', 'Plain End'],
      }
    ];
    component.ngOnInit();
    expect(component.items.length).toBe(1);
    expect(component.items[0].label).toBe('C1');
    expect(component.items[0].placeholder).toBe('Connector');
    expect(component.items[0].selectedValue).toBe('Female End1');
    expect(component.items[0].width).toBe('100%');
    expect(component.items[0].height).toBe('30px');
  });

  it('should init with default values', () => {
    component.connectors = [
      {
        label: 'C1',
        data: ['Female End1', 'Female End2', 'Plain End'],
        placeholder: 'Connector',
        selectedValue: 'Plain End',
        width: '50%',
        height: '40px'
      }
    ];
    component.ngOnInit();
    expect(component.items.length).toBe(1);
    expect(component.items[0].label).toBe('C1');
    expect(component.items[0].placeholder).toBe('Connector');
    expect(component.items[0].selectedValue).toBe('Plain End');
    expect(component.items[0].width).toBe('50%');
    expect(component.items[0].height).toBe('40px');
  });

  it('should emit onValueChanged', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('test', 'test', 0);
    expect(spy).lastCalledWith({"label": 'test', "value": 'test', "index": 0});
  });

  it('should emit onClick', () => {
    const spy = jest.spyOn(component.getLink, 'emit');
    component.onClick();
    expect(spy).toHaveBeenCalled();
  });
  it('should update maxWidth when itemWidth is greater than current maxWidth', () => {
    //Arrange
    const items = ['Short', 'Medium length', 'Really long string'];

    // Mock DOM element creation
    const mockDivElement = document.createElement('div');
    
    // Mock offsetWidth to return different widths for different items
    jest.spyOn(document, 'createElement').mockReturnValue(mockDivElement);

    // Define `offsetWidth` property for each simulated element
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 50, configurable: true });
    
    // Simulate different widths for each item by updating `offsetWidth` for each call
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 50, configurable: true }); // Short
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 100, configurable: true }); // Medium length
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 200, configurable: true }); // Really long string

    // Act: Call the function to test
    const maxWidth = component['getMaxContentWidth'](items);
    
    // Assert
    expect(maxWidth).toBe('230'); 
  });
});
