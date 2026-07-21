import { FilterTypePipe } from './filter-type.pipe';
import { IntegratedDistributorsFilters } from '@hcworkspace/admin-assist-portal/app';

describe('FilterTypePipe', () => {
  let pipe: FilterTypePipe;

  const originalTypes = IntegratedDistributorsFilters.types;

  beforeEach(() => {
    pipe = new FilterTypePipe();

    (IntegratedDistributorsFilters as any).types = {
      isActive: 'boolean',
      onboardingDate: 'date',
      companyId: 'number',
      region: 'string',
    };
  });

  afterAll(() => {
    (IntegratedDistributorsFilters as any).types = originalTypes;
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return "text" if the input value is null or undefined', () => {
    expect(pipe.transform(null)).toBe('text');
    expect(pipe.transform(undefined)).toBe('text');
    expect(pipe.transform('')).toBe('text');
  });

  it('should return the correct type from IntegratedDistributorsFilters for a known key', () => {
    expect(pipe.transform('isActive')).toBe('boolean');
    expect(pipe.transform('onboardingDate')).toBe('date');
    expect(pipe.transform('companyId')).toBe('number');
  });

  it('should return "string" if the key exists in IntegratedDistributorsFilters but is defined as "string"', () => {
    expect(pipe.transform('region')).toBe('string');
  });

  it('should return "string" as a fallback if the key does not exist in the types mapping', () => {
    expect(pipe.transform('unknownKey')).toBe('string');
  });

  it('should handle case sensitivity correctly based on the model keys', () => {
    expect(pipe.transform('isactive')).toBe('string');
  });
});
