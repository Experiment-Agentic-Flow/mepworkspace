import { TestBed } from '@angular/core/testing';
import { DeviceCombination, DeviceCombinationOptions, OcpdOptions, ProtectiveDevice } from '../common.models';
import { ProtectivedeviceSelectorNavigationService } from './protectivedevice-selector-navigation-service';

jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceSelectorNavigationService', () => {
  let service: ProtectivedeviceSelectorNavigationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProtectivedeviceSelectorNavigationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should showPdc', () => {
    let showPdc = service.showPdc(undefined);
    expect(showPdc).toBe(false);

    let deviceCombinationEntity = {
      currentState: {
        ocpd: {} as ProtectiveDevice,
        rcd: {} as ProtectiveDevice,
        afdd: {} as ProtectiveDevice
      } as DeviceCombination,
      options: {
        ocpd: null
      } as DeviceCombinationOptions
    };
    showPdc = service.showPdc(deviceCombinationEntity);
    expect(showPdc).toBe(false);

    deviceCombinationEntity.options = {
      ocpd: {} as OcpdOptions
    } as DeviceCombinationOptions;
    showPdc = service.showPdc(deviceCombinationEntity)
    expect(showPdc).toBe(true);
  });
});