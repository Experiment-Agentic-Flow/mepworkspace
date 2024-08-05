import { TestBed } from '@angular/core/testing';
import { DeviceCombination, DeviceCombinationEntity, DeviceCombinationOptions, NavigationServiceAction, OcpdOptions, ProtectiveDevice } from '../common.models';
import { ProtectivedeviceSelectorNavigationService } from './protectivedevice-selector-navigationService';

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
    } as DeviceCombinationEntity;
    showPdc = service.showPdc(deviceCombinationEntity);
    expect(showPdc).toBe(false);

    deviceCombinationEntity.options = {
      ocpd: {} as OcpdOptions
    } as DeviceCombinationOptions;
    service.action = NavigationServiceAction.Cancel;
    showPdc = service.showPdc(deviceCombinationEntity)
    expect(showPdc).toBe(true);

    service.action = NavigationServiceAction.Select;
    service.selectionDetailsRetrieved = false;
    showPdc = service.showPdc(deviceCombinationEntity);
    expect(service.action).toBe(NavigationServiceAction.Select);
    expect(showPdc).toBe(false);

    service.selectionDetailsRetrieved = true;
    showPdc = service.showPdc(deviceCombinationEntity);
    expect(service.action).toBe(NavigationServiceAction.Cancel);
    expect(showPdc).toBe(true);
  });
});