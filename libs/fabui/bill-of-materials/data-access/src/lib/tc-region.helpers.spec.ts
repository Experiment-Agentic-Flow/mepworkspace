import { corsaRegionToTcRegion } from './tc-region.helpers';

describe('corsaRegionToTcRegion', () => {
  it('maps the known Corsa region values to TC codes', () => {
    expect(corsaRegionToTcRegion('northAmerica')).toBe('us');
    expect(corsaRegionToTcRegion('europe')).toBe('eu');
    expect(corsaRegionToTcRegion('asiaPacific')).toBe('ap');
    expect(corsaRegionToTcRegion('australia')).toBe('ap-au');
  });

  it('maps legacy short aliases', () => {
    expect(corsaRegionToTcRegion('na')).toBe('us');
    expect(corsaRegionToTcRegion('eu')).toBe('eu');
    expect(corsaRegionToTcRegion('ap')).toBe('ap');
  });

  it('passes through values that are already TC codes', () => {
    expect(corsaRegionToTcRegion('us')).toBe('us');
    expect(corsaRegionToTcRegion('ap-au')).toBe('ap-au');
  });

  it('is case-insensitive and trims whitespace', () => {
    expect(corsaRegionToTcRegion('  NorthAmerica  ')).toBe('us');
    expect(corsaRegionToTcRegion('EUROPE')).toBe('eu');
  });

  it('defaults to "us" with a warning for empty or null input', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(corsaRegionToTcRegion(null)).toBe('us');
    expect(corsaRegionToTcRegion(undefined)).toBe('us');
    expect(corsaRegionToTcRegion('')).toBe('us');
    expect(corsaRegionToTcRegion('   ')).toBe('us');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('defaults to "us" with a warning for unrecognized input', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(corsaRegionToTcRegion('mars')).toBe('us');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('unrecognized TC region "mars"'));
    warn.mockRestore();
  });
});
