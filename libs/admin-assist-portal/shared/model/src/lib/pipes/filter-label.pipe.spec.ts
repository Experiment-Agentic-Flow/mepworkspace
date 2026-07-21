import { FilterLabelPipe } from './filter-label.pipe';

describe('FilterLabelPipe', () => {
  let pipe: FilterLabelPipe;

  const mockOptions = [
    { id: 'status', label: 'Company Status' },
    { id: 'type', label: 'Distributor Type' },
    { id: 'date', label: 'Joined Date' },
  ];

  beforeEach(() => {
    pipe = new FilterLabelPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the correct label for a matching ID', () => {
    const result = pipe.transform('status', mockOptions);
    expect(result).toBe('Company Status');
  });

  [null, undefined].forEach((value) => {
    it(`should return an empty string if ID is ${value}`, () => {
      expect(pipe.transform(value as any, mockOptions)).toBe('');
    });

    it(`should return an empty string if options array is ${value}`, () => {
      expect(pipe.transform('status', value as any)).toBe('');
    });
  });

  it('should return an empty string if the ID is not found in the options', () => {
    const result = pipe.transform('non-existent-id', mockOptions);
    expect(result).toBe('');
  });

  it('should return an empty string if the options array is empty', () => {
    const result = pipe.transform('status', []);
    expect(result).toBe('');
  });

  it('should be case sensitive regarding the ID match', () => {
    const result = pipe.transform('STATUS', mockOptions);
    expect(result).toBe('');
  });

  it('should handle IDs that are empty strings', () => {
    expect(pipe.transform('', mockOptions)).toBe('');
  });
});
