import { TestBed } from '@angular/core/testing';
import { ElectricaldomainProtectivedeviceDataAccessModule } from './electricaldomain-protectivedevice-data-access.module';
import { AptrinsicService } from '../../../../../shared/platform/gainsight/util/src';

jest.mock('../../../../../shared/platform/gainsight/util/src', () => ({
  AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ElectricaldomainProtectivedeviceDataAccessModule', () => {
  beforeEach(async () => {
  let aptrinsicService = {
        aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [ElectricaldomainProtectivedeviceDataAccessModule],
      providers: [
        { provide: AptrinsicService, useValue: aptrinsicService },
      ]
    }).compileComponents();
  });

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainProtectivedeviceDataAccessModule).toBeDefined();
  });
});
