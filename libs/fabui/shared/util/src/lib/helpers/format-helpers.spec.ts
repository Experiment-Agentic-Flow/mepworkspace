import { getProjectAddress } from './format-helpers';
import { Project } from '@hcworkspace/fabui/shared/data-access';

describe('getProjectAddress', () => {
  it('should return formatted address when all shipping fields are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '123 Main St',
      shippingCity: 'New York',
      shippingProvinceState: 'NY'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('123 Main St, New York, NY');
  });

  it('should return formatted address when only street address and city are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '456 Oak Ave',
      shippingCity: 'Los Angeles'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('456 Oak Ave, Los Angeles');
  });

  it('should return formatted address when only city and state are provided', () => {
    const project: Partial<Project> = {
      shippingCity: 'Chicago',
      shippingProvinceState: 'IL'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Chicago, IL');
  });

  it('should return formatted address when only street address is provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '789 Pine Rd'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('789 Pine Rd');
  });

  it('should fallback to location label when no shipping fields are provided', () => {
    const project: Partial<Project> = {
      location: 'north-america'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('North America');
  });

  it('should fallback to location label for Europe', () => {
    const project: Partial<Project> = {
      location: 'europe'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Europe');
  });

  it('should fallback to location label for Asia', () => {
    const project: Partial<Project> = {
      location: 'asia'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Asia');
  });

  it('should fallback to location label for Australia', () => {
    const project: Partial<Project> = {
      location: 'australia'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Australia');
  });

  it('should return "No location specified" when location value is not in predefined options', () => {
    const project: Partial<Project> = {
      location: 'unknown-region'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('No location specified');
  });

  it('should return "No location specified" when no shipping fields or location are provided', () => {
    const project: Partial<Project> = {};

    const result = getProjectAddress(project as Project);

    expect(result).toBe('No location specified');
  });

  it('should prioritize shipping fields over location when both are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '321 Elm St',
      shippingCity: 'Boston',
      shippingProvinceState: 'MA',
      location: 'europe'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('321 Elm St, Boston, MA');
  });

  it('should handle empty string shipping fields gracefully', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '',
      shippingCity: '',
      shippingProvinceState: '',
      location: 'asia'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Asia');
  });

  it('should handle null shipping fields and fall back to location', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: null as any,
      shippingCity: null as any,
      shippingProvinceState: null as any,
      location: 'australia'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Australia');
  });

  it('should handle undefined shipping fields and fall back to location', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: undefined,
      shippingCity: undefined,
      shippingProvinceState: undefined,
      location: 'north-america'
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('North America');
  });
});