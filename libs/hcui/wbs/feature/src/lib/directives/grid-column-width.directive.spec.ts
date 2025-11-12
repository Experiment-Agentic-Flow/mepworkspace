import { ElementRef } from '@angular/core';
import { GridColumnWidthDirective } from './grid-column-width.directive';

// Minimal ResizeObserver polyfill for Jest
class ResizeObserverMock {
  callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe() {}
  unobserve() {}
  disconnect() {}
}

describe('GridColumnWidthDirective', () => {
  let directive: GridColumnWidthDirective;
  let mockElementRef: ElementRef;

  beforeAll(() => {
    // Polyfill ResizeObserver for Jest
    global.ResizeObserver = ResizeObserverMock as any;
  });

  beforeEach(() => {
    mockElementRef = new ElementRef(document.createElement('div'));
    directive = new GridColumnWidthDirective(mockElementRef);
  });

  it('should create', () => {
    expect(directive).toBeTruthy();
  });

   it('should emit width values from ResizeObserver entries', () => {
    const directive = new GridColumnWidthDirective(new ElementRef(document.createElement('div')));
    const emittedWidths: number[] = [];

    directive.columnWidthDetected.subscribe(width => emittedWidths.push(width));

    // Simulate ResizeObserver callback
    const entries = [
      { contentRect: { width: 100 } },
      { contentRect: { width: 200 } },
    ] as ResizeObserverEntry[];

    directive['resizeObserver']['callback'](entries, {} as ResizeObserver);

    expect(emittedWidths).toEqual([100, 200]);
  });

  it('should find and observe TD parent on init', () => {
    const td = document.createElement('td');
    const element = document.createElement('div');
    td.appendChild(element);
    document.body.appendChild(td);

    const elementRef = new ElementRef(element);
    const dir = new GridColumnWidthDirective(elementRef);
    const observeSpy = jest.spyOn(dir['resizeObserver'], 'observe');

    dir.ngOnInit();

    expect(observeSpy).toHaveBeenCalledWith(td);

    // Cleanup
    document.body.removeChild(td);
  });

  it('should warn when no TD parent exists', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    directive.ngOnInit();

    expect(consoleSpy).toHaveBeenCalledWith('No TD cell found for column width detection');
    consoleSpy.mockRestore();
  });
});
