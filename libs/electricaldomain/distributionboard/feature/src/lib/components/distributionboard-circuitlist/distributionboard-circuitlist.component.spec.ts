import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { DeviceCombinationEntityByLocationId, ProtectiveDevice, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { Circuit } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { MockService } from 'ng-mocks';
import { getDeviceName } from '../../../../../../common/data-access/src/lib/common.functions';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DeviceNamePart, DistributionboardCircuitlistComponent } from './distributionboard-circuitlist.component';

describe('DistributionboardCircuitlistComponent', () => {
  let component: DistributionboardCircuitlistComponent;
  let fixture: ComponentFixture<DistributionboardCircuitlistComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      getBulkCombinationOptions: jasmine.createSpy('getBulkCombinationOptions'),
    };

    await TestBed.configureTestingModule({
      imports: [
        DistributionboardCircuitlistComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub },
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardCircuitlistComponent);
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    translocoService = TestBed.inject(TranslocoService);

    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ngOnInit -> getBulkCombinationOptions', () => {
    const projectId = 'projectId';
    const dbId = 'dbId';

    component.projectId = projectId;
    component.dbId = dbId;

    (protectivedeviceFacadeStub.getBulkCombinationOptions as jasmine.Spy).calls.reset();
    navigationService.getBulkCombinationOptionsHasBeenCalled = true;
    component.ngOnInit();
    expect(protectivedeviceFacadeStub.getBulkCombinationOptions).not.toHaveBeenCalled();

    navigationService.getBulkCombinationOptionsHasBeenCalled = false;
    component.ngOnInit();
    expect(protectivedeviceFacadeStub.getBulkCombinationOptions).toHaveBeenCalledOnceWith(projectId, dbId, navigationService.action);
  });

  it('should showCircuits', () => {
    let circuits: Circuit[] | undefined = undefined;
    let deviceByLocationId: DeviceCombinationEntityByLocationId | undefined = {};
    let result = component.showCircuits(circuits, deviceByLocationId);
    expect(result).toBe(false);

    circuits = [];
    deviceByLocationId = undefined;
    result = component.showCircuits(circuits, deviceByLocationId);
    expect(result).toBe(false);

    deviceByLocationId = {};
    result = component.showCircuits(circuits, deviceByLocationId);
    expect(result).toBe(true);
  });

  describe('getDeviceName', () => {
    it('should getDevicesName: undefined or null key', () => {
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        'location1': {
          currentState: {
            ocpd: {
              manufacturer: 'M1',
              family: 'F1',
              type: 'T1',
              protection: 'P1',
              rating: 42,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      let result = component.getDevicesName(deviceByLocationId, undefined);
      const expected: DeviceNamePart[] = [];
      expect(result).toEqual(expected);

      result = component.getDevicesName(deviceByLocationId, null);
      expect(result).toEqual(expected);
    });

    it('should getDevicesName: no key is found in the dictionary', () => {
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        'location1': {
          currentState: {
            ocpd: {
              manufacturer: 'M1',
              family: 'F1',
              type: 'T1',
              protection: 'P1',
              rating: 42,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, 'location2');
      const expected: DeviceNamePart[] = [];
      expect(result).toEqual(expected);
    });

    it('should getDevicesName: no protections', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);
      const expected: DeviceNamePart[] = [];
      expect(result).toEqual(expected);
    });

    it('should getDevicesName: ocpd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            ocpd: {
              manufacturer: 'M1',
              family: 'F1',
              type: 'T1',
              protection: 'P1',
              rating: 42,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const ocpd = deviceCombinationEntity.currentState?.ocpd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.overcurrentProtectiveDevice: ", isBold: true });
      expected.push({ text: getDeviceName(ocpd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });

    it('should getDevicesName: rcd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            rcd: {
              manufacturer: 'M2',
              family: 'F2',
              type: 'T2',
              protection: 'P2',
              rating: 43,
              isAutoRating: true
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const rcd = deviceCombinationEntity.currentState?.rcd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.residualCurrentDevice: ", isBold: true });
      expected.push({ text: getDeviceName(rcd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });

    it('should getDevicesName: afdd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            afdd: {
              manufacturer: 'M3',
              family: 'F3',
              type: 'T3',
              protection: 'P3',
              rating: 44,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const afdd = deviceCombinationEntity.currentState?.afdd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.arcFaultDetectionDevice: ", isBold: true });
      expected.push({ text: getDeviceName(afdd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });

    it('should getDevicesName: ocpd + rcd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            ocpd: {
              manufacturer: 'M1',
              family: 'F1',
              type: 'T1',
              protection: 'P1',
              rating: 42,
              isAutoRating: false
            } as ProtectiveDevice,
            rcd: {
              manufacturer: 'M2',
              family: 'F2',
              type: 'T2',
              protection: 'P2',
              rating: 43,
              isAutoRating: true
            } as ProtectiveDevice,
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const ocpd = deviceCombinationEntity.currentState?.ocpd;
      const rcd = deviceCombinationEntity.currentState?.rcd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.overcurrentProtectiveDevice: ", isBold: true });
      expected.push({ text: getDeviceName(ocpd!, translocoService), isBold: false });
      expected.push({ text: "\n", isBold: false });
      expected.push({ text: "common.protection.residualCurrentDevice: ", isBold: true });
      expected.push({ text: getDeviceName(rcd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });

    it('should getDevicesName: ocpd + afdd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            ocpd: {
              manufacturer: 'M1',
              family: 'F1',
              type: 'T1',
              protection: 'P1',
              rating: 42,
              isAutoRating: false
            } as ProtectiveDevice,
            afdd: {
              manufacturer: 'M3',
              family: 'F3',
              type: 'T3',
              protection: 'P3',
              rating: 44,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const ocpd = deviceCombinationEntity.currentState?.ocpd;
      const afdd = deviceCombinationEntity.currentState?.afdd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.overcurrentProtectiveDevice: ", isBold: true });
      expected.push({ text: getDeviceName(ocpd!, translocoService), isBold: false });
      expected.push({ text: "\n", isBold: false });
      expected.push({ text: "common.protection.arcFaultDetectionDevice: ", isBold: true });
      expected.push({ text: getDeviceName(afdd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });

    it('should getDevicesName: rcd + afdd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            rcd: {
              manufacturer: 'M2',
              family: 'F2',
              type: 'T2',
              protection: 'P2',
              rating: 43,
              isAutoRating: true
            } as ProtectiveDevice,
            afdd: {
              manufacturer: 'M3',
              family: 'F3',
              type: 'T3',
              protection: 'P3',
              rating: 44,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const rcd = deviceCombinationEntity.currentState?.rcd;
      const afdd = deviceCombinationEntity.currentState?.afdd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.residualCurrentDevice: ", isBold: true });
      expected.push({ text: getDeviceName(rcd!, translocoService), isBold: false });
      expected.push({ text: "\n", isBold: false });
      expected.push({ text: "common.protection.arcFaultDetectionDevice: ", isBold: true });
      expected.push({ text: getDeviceName(afdd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });

    it('should getDevicesName: ocpd + rcd + afdd', () => {
      const location1 = 'location1';
      const deviceByLocationId: DeviceCombinationEntityByLocationId = {
        location1: {
          currentState: {
            ocpd: {
              manufacturer: 'M1',
              family: 'F1',
              type: 'T1',
              protection: 'P1',
              rating: 42,
              isAutoRating: false
            } as ProtectiveDevice,
            rcd: {
              manufacturer: 'M2',
              family: 'F2',
              type: 'T2',
              protection: 'P2',
              rating: 43,
              isAutoRating: true
            } as ProtectiveDevice,
            afdd: {
              manufacturer: 'M3',
              family: 'F3',
              type: 'T3',
              protection: 'P3',
              rating: 44,
              isAutoRating: false
            } as ProtectiveDevice
          }
        }
      };

      const result = component.getDevicesName(deviceByLocationId, location1);

      const deviceCombinationEntity = deviceByLocationId[location1];
      const ocpd = deviceCombinationEntity.currentState?.ocpd;
      const rcd = deviceCombinationEntity.currentState?.rcd;
      const afdd = deviceCombinationEntity.currentState?.afdd;

      const expected: DeviceNamePart[] = [];
      expected.push({ text: "common.protection.overcurrentProtectiveDevice: ", isBold: true });
      expected.push({ text: getDeviceName(ocpd!, translocoService), isBold: false });
      expected.push({ text: "\n", isBold: false });
      expected.push({ text: "common.protection.residualCurrentDevice: ", isBold: true });
      expected.push({ text: getDeviceName(rcd!, translocoService), isBold: false });
      expected.push({ text: "\n", isBold: false });
      expected.push({ text: "common.protection.arcFaultDetectionDevice: ", isBold: true });
      expected.push({ text: getDeviceName(afdd!, translocoService), isBold: false });

      expect(result).toEqual(expected);
    });
  });

  it('getPhaseDisplayName', () => {
    let circuit = { isThreePhase: true, specificPhase: null } as Circuit;
    let result = component.getPhaseDisplayName(circuit);
    expect(result).toBe("distributionboard.circuitList.l123");

    circuit.isThreePhase = false;
    circuit.specificPhase = SpecificPhase.SingleA;
    result = component.getPhaseDisplayName(circuit);
    expect(result).toBe("distributionboard.circuitList.l1");

    circuit.specificPhase = SpecificPhase.SingleB;
    result = component.getPhaseDisplayName(circuit);
    expect(result).toBe("distributionboard.circuitList.l2");

    circuit.specificPhase = SpecificPhase.SingleC;
    result = component.getPhaseDisplayName(circuit);
    expect(result).toBe("distributionboard.circuitList.l3");

    circuit.specificPhase = undefined;
    result = component.getPhaseDisplayName(circuit);
    expect(result).toBe("");
  });
});