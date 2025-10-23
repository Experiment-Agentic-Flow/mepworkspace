import { TestBed } from '@angular/core/testing';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { SharedEstimatingDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/tokens';
import { of } from 'rxjs';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { sharedEstimatingDrawingsConfigFactory } from './shared-estimating-drawings.config';

describe('SharedEstimatingDrawingsConfig', () => {
  let livecountConnectLicenseServiceMock: Partial<LivecountConnectLicenseService>;
  let config: SharedEstimatingDrawingsConfig;

  beforeEach(() => {
    livecountConnectLicenseServiceMock = {
      enableTrimbleConnectProjects$: of(true),
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: LivecountConnectLicenseService,
          useValue: livecountConnectLicenseServiceMock,
        },
      ],
    });

    config = sharedEstimatingDrawingsConfigFactory(
      livecountConnectLicenseServiceMock as LivecountConnectLicenseService
    );
  });

  it('should create a config object', () => {
    expect(config).toBeDefined();
  });

  it('should set isNoDrawingRequired$ to an Observable of false', (done) => {
    config.isNoDrawingRequired$.subscribe((value) => {
      expect(value).toBe(false);
      done();
    });
  });

  it('should set documentManagerRouteLink to the attachments route', () => {
    expect(config.documentManagerRouteLink).toBe(`/${ROUTE_PATHS.ATTACHMENTS}`);
  });

  it('should use the enableTrimbleConnectProjects$ from the LivecountConnectLicenseService', (done) => {
    config.enableTrimbleConnectProjects$.subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should pass through the enableTrimbleConnectProjects$ value from service', (done) => {
    // Arrange
    livecountConnectLicenseServiceMock.enableTrimbleConnectProjects$ = of(false);

    // Act
    const newConfig = sharedEstimatingDrawingsConfigFactory(
      livecountConnectLicenseServiceMock as LivecountConnectLicenseService
    );

    // Assert
    newConfig.enableTrimbleConnectProjects$.subscribe((value) => {
      expect(value).toBe(false);
      done();
    });
  });
});
