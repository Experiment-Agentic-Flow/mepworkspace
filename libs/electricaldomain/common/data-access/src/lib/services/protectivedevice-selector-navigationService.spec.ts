import { TestBed } from '@angular/core/testing';
import { NavigationServiceAction, ProtectiveDevice } from '../common.models';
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

  //TODO
  //TODO
  //TODO
  //TODO
  // it('should showPdc', () => {
  //   let showPdc = service.showPdc(undefined, undefined, undefined);
  //   expect(showPdc).toBe(false);

  //   showPdc = service.showPdc(null, undefined, undefined);
  //   expect(showPdc).toBe(false);

  //   let ocpd = {} as Ocpd;
  //   // ocpd.isMandatory is undefined;
  //   showPdc = service.showPdc(ocpd, undefined, undefined);
  //   expect(showPdc).toBe(false);

  //   ocpd.isMandatory = true;
  //   // ocpd.protectiveDevice is undefined;
  //   showPdc = service.showPdc(ocpd, undefined, undefined);
  //   expect(showPdc).toBe(false);

  //   ocpd.protectiveDevice = {} as ProtectiveDevice;
  //   showPdc = service.showPdc(ocpd, undefined, undefined);
  //   expect(showPdc).toBe(false);

  //   let rcd = {} as ProtectiveDevice;
  //   let afdd = {} as ProtectiveDevice;
  //   service.action = NavigationServiceAction.Cancel;
  //   showPdc = service.showPdc(ocpd, rcd, afdd);
  //   expect(showPdc).toBe(true);

  //   service.action = NavigationServiceAction.Select;
  //   service.selectionDetailsRetrieved = false;
  //   showPdc = service.showPdc(ocpd, rcd, afdd);
  //   expect(service.action).toBe(NavigationServiceAction.Select);
  //   expect(showPdc).toBe(false);

  //   service.selectionDetailsRetrieved = true;
  //   showPdc = service.showPdc(ocpd, rcd, afdd);
  //   expect(service.action).toBe(NavigationServiceAction.Cancel);
  //   expect(showPdc).toBe(true);
  // });
});