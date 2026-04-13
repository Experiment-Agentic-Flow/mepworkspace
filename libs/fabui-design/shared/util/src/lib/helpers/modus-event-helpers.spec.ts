import {
  extractModusValue,
  extractModusNumberValue,
  extractModusBooleanValue,
  extractModusDateValue,
  extractModusExpandedState,
} from './modus-event-helpers';

describe('extractModusValue', () => {
  it('should extract a string detail from a CustomEvent', () => {
    const event = new CustomEvent<string>('valueChange', { detail: 'hello' });
    expect(extractModusValue(event)).toBe('hello');
  });

  it('should extract value from detail.target.value when detail is an object', () => {
    const event = new CustomEvent('inputChange', { detail: { target: { value: 'from-target' } } });
    expect(extractModusValue(event as CustomEvent<string>)).toBe('from-target');
  });

  it('should stringify non-string, non-object detail values', () => {
    const event = new CustomEvent<string>('valueChange', { detail: 42 as unknown as string });
    expect(extractModusValue(event)).toBe('42');
  });

  it('should return empty string when CustomEvent detail is null', () => {
    const event = new CustomEvent<string>('valueChange', { detail: null as unknown as string });
    expect(extractModusValue(event)).toBe('');
  });

  it('should extract value from a plain DOM Event target', () => {
    const input = document.createElement('input');
    input.value = 'dom-value';
    const event = new Event('input');
    Object.defineProperty(event, 'target', { value: input });
    expect(extractModusValue(event)).toBe('dom-value');
  });

  it('should return empty string when plain Event has no target', () => {
    const event = new Event('input');
    expect(extractModusValue(event)).toBe('');
  });

  it('should return empty string when detail is an Event instance without target.value', () => {
    const innerEvent = new Event('inner');
    const customEvent = new CustomEvent('outer', { detail: innerEvent });
    expect(extractModusValue(customEvent as CustomEvent<string>)).toBe('');
  });
});

describe('extractModusNumberValue', () => {
  it('should extract a number detail from a CustomEvent', () => {
    const event = new CustomEvent<number>('valueChange', { detail: 42 });
    expect(extractModusNumberValue(event)).toBe(42);
  });

  it('should parse a numeric string detail', () => {
    const event = new CustomEvent<string>('valueChange', { detail: '3.14' });
    expect(extractModusNumberValue(event as unknown as CustomEvent<number | string>)).toBe(3.14);
  });

  it('should return 0 for non-numeric detail', () => {
    const event = new CustomEvent<string>('valueChange', { detail: 'abc' });
    expect(extractModusNumberValue(event as unknown as CustomEvent<number | string>)).toBe(0);
  });

  it('should extract value from a plain DOM Event target', () => {
    const input = document.createElement('input');
    input.value = '7';
    const event = new Event('input');
    Object.defineProperty(event, 'target', { value: input });
    expect(extractModusNumberValue(event)).toBe(7);
  });
});

describe('extractModusBooleanValue', () => {
  it('should extract a boolean detail from a CustomEvent (true)', () => {
    const event = new CustomEvent<boolean>('checkedChange', { detail: true });
    expect(extractModusBooleanValue(event)).toBe(true);
  });

  it('should extract a boolean detail from a CustomEvent (false)', () => {
    const event = new CustomEvent<boolean>('checkedChange', { detail: false });
    expect(extractModusBooleanValue(event)).toBe(false);
  });

  it('should extract checked from a plain DOM Event target', () => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    const event = new Event('change');
    Object.defineProperty(event, 'target', { value: checkbox });
    expect(extractModusBooleanValue(event)).toBe(true);
  });

  it('should return false when plain Event has no target', () => {
    const event = new Event('change');
    expect(extractModusBooleanValue(event)).toBe(false);
  });
});

describe('extractModusDateValue', () => {
  it('should extract the date string from a CustomEvent detail', () => {
    const event = new CustomEvent<string>('valueChange', { detail: '2024-01-15' });
    expect(extractModusDateValue(event)).toBe('2024-01-15');
  });
});

describe('extractModusExpandedState', () => {
  it('should return true when detail is boolean true', () => {
    const event = new CustomEvent<boolean>('expandedChange', { detail: true });
    expect(extractModusExpandedState(event as CustomEvent<boolean | { expanded: boolean }>)).toBe(true);
  });

  it('should return false when detail is boolean false', () => {
    const event = new CustomEvent<boolean>('expandedChange', { detail: false });
    expect(extractModusExpandedState(event as CustomEvent<boolean | { expanded: boolean }>)).toBe(false);
  });

  it('should return true when detail is an object with expanded: true', () => {
    const event = new CustomEvent('expandedChange', { detail: { expanded: true } });
    expect(extractModusExpandedState(event as CustomEvent<boolean | { expanded: boolean }>)).toBe(true);
  });

  it('should return false when detail is an object with expanded: false', () => {
    const event = new CustomEvent('expandedChange', { detail: { expanded: false } });
    expect(extractModusExpandedState(event as CustomEvent<boolean | { expanded: boolean }>)).toBe(false);
  });

  it('should return false when detail is an unexpected object without expanded', () => {
    const event = new CustomEvent('expandedChange', { detail: {} as { expanded: boolean } });
    expect(extractModusExpandedState(event as CustomEvent<boolean | { expanded: boolean }>)).toBe(false);
  });
});
