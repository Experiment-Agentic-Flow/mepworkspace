/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { getMaxContentWidth } from './common.utils';

describe('getMaxContentWidth', () => {
  let createElementSpy: jest.SpyInstance;
  let mockDivElement: HTMLDivElement;

  beforeEach(() => {
    mockDivElement = document.createElement('div');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should update maxWidth when itemWidth is greater than current maxWidth', () => {
    //Arrange

    //Arrange
    const items = ['Short', 'Medium length', 'Really long string'];

    // Mock offsetWidth to return different widths for different items
    jest.spyOn(document, 'createElement').mockReturnValue(mockDivElement);

    // Define `offsetWidth` property for each simulated element
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 50, configurable: true });

    // Simulate different widths for each item by updating `offsetWidth` for each call
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 50, configurable: true }); // Short
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 100, configurable: true }); // Medium length
    Object.defineProperty(mockDivElement, 'offsetWidth', { value: 200, configurable: true }); // Really long string

    // Act: Call the function to test
    const maxWidth = getMaxContentWidth(items);

    // Assert
    expect(maxWidth).toBe('230');
  });
});
