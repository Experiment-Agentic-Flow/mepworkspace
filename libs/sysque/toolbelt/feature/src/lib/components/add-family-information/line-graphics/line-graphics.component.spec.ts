/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LineGraphicsComponent } from './line-graphics.component';
import { LineGraphicsDialogConfig } from './types';

describe('LineGraphicsComponent', () => {
  let component: LineGraphicsComponent;
  let mockConfig: LineGraphicsDialogConfig;

  beforeEach(() => {
    mockConfig = {
      color: '240,28,28',
      patterns: ['solid', 'dashed'],
      currentPattern: 'solid',
      lineWeight: 1,
      apply: jest.fn(),
      close: jest.fn(),
    };

    component = new LineGraphicsComponent();
    component.config = mockConfig;
  });

  it('should initialize with correct values', () => {
    component.ngOnInit();

    expect(component.currentColor).toBe('#f01c1c');
    expect(component.patterns).toEqual(['solid', 'dashed']);
    expect(component.currentPattern).toBe('solid');
    expect(component.currentLineWeight).toBe(1);
  });

  it('should change color correctly', () => {
    component.onColorChange('blue');

    expect(component.currentColor).toBe('blue');
  });

  it('should apply changes correctly', () => {
    component.currentColor = '#f01c1c';
    component.currentPattern = 'dashed';
    component.currentLineWeight = 2;

    component.applyChanges();

    expect(mockConfig.color).toBe('240,28,28');
    expect(mockConfig.currentPattern).toBe('dashed');
    expect(mockConfig.lineWeight).toBe(2);
    expect(mockConfig.apply).toHaveBeenCalled();
  });

  it('should discard changes correctly', () => {
    component.currentColor = 'blue';
    component.currentPattern = 'dashed';
    component.currentLineWeight = 2;

    component.discardChanges();

    expect(component.currentColor).toBe('#f01c1c');
    expect(component.patterns).toEqual(['solid', 'dashed']);
    expect(component.currentPattern).toBe('solid');
    expect(component.currentLineWeight).toBe(1);
  });

  it('should change the current pattern on onPatternChange', () => {
    const newPattern = 'test';
    component.onPatternChange(newPattern);
    expect(component.currentPattern).toBe(newPattern);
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

  it('should close dialog correctly', () => {
    component.closeDialog();

    expect(mockConfig.close).toHaveBeenCalled();
  });
});