import { TestBed, waitForAsync } from '@angular/core/testing';
import { ConnectViewerFeatureModule } from './connect-viewer-feature.module';

describe('LivecountConnectViewerFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ConnectViewerFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(ConnectViewerFeatureModule).toBeDefined();
    expect(ConnectViewerFeatureModule.forRoot({ trimbleConnectEnvironment: 'stage' })).toBeDefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
