/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownServiceTypeComponent } from './sysque-dropdown-service-type.component';

describe('SysqueDropdownServiceTypeComponent', () => {
  let component: SysqueDropdownServiceTypeComponent;
  let fixture: ComponentFixture<SysqueDropdownServiceTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownServiceTypeComponent],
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
    const mockData = ['item1', 'item2'];
    component.data = mockData;
    const mockWidth = '100';
    jest.spyOn(component, 'getMaxContentWidth').mockReturnValue(mockWidth);

    component.ngOnInit();

    expect(component.getMaxContentWidth).toHaveBeenCalledWith(mockData);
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

  it('should update maxWidth when itemWidth is greater than current maxWidth', () => {
    // Arrange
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
    expect(maxWidth).toBe('230'); // 200 + 30 padding
  });

});
