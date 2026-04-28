import { describe, expect, it } from '@jest/globals';
import { WorkPackagesDataAccessConfig } from './work-packages.config';

describe('WorkPackagesDataAccessConfig', () => {
  it('should default corsaApiUrl to empty string', () => {
    const config = new WorkPackagesDataAccessConfig();
    expect(config.corsaApiUrl).toBe('');
  });
});
