import { of } from 'rxjs';
import { SharedEstimatingDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/tokens';
import { sharedEstimatingDrawingsConfig } from './shared-estimating-drawings.config';

describe('SharedEstimatingDrawingsConfig', () => {
  let config: SharedEstimatingDrawingsConfig;

  beforeEach(() => {
    // Since the config is a simple object, we can just reference it directly
    config = sharedEstimatingDrawingsConfig;
  });

  it('should create a config object', () => {
    expect(config).toBeDefined();
  });

  it('should set isNoDrawingRequired$ to an Observable of true', (done) => {
    config.isNoDrawingRequired$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should set documentManagerRouteLink to "/attachments"', () => {
    expect(config.documentManagerRouteLink).toBe('/attachments');
  });

  it('should set enableTrimbleConnectProjects$ to an Observable of true', (done) => {
    config.enableTrimbleConnectProjects$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });
});
