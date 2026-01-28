import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { GainsightHelperService } from '../../../../../../electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { UiConfigReaderService } from '../../../../../../electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { CircuitProtectionDeviceType, DeviceType, DeviceUseCase, NavigationServiceAction, VoltageLevel } from '../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProtectivedeviceFacade } from '../../../../../protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceSingleBaseComponent } from './protectivedevice-single-base';

jest.mock('../../../../../../shared/platform/gainsight/util/src/lib/services/aptrinsic.service', () => ({
    AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../shared/platform/mep-authenticate/data-access/src/lib/services/token-parser.service', () => ({
    TokenParserService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade', () => ({
    MepAuthenticateFacade: jest.fn().mockImplementation(() => ({
        authenticatedLogin: jest.fn()
    }))
}));
jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-account', () => ({
  GainsightAccount: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

class MockProtectivedeviceFacade {
    deviceCombinationEntity$ = of(null);
    isApplyingSignal = of(false);
    isApplyEnabledSignal = of(true);
    handleNavigationAction = jest.fn();
    getCombinationOptions = jest.fn();
    addDevice = jest.fn();
    removeDevice = jest.fn();
    updateIsExemptFromEarthFaultSelectivityChecks = jest.fn();
    applyCombinationChanges = jest.fn();
}

class MockNavigationService {
    action = NavigationServiceAction.Select;
    deviceCallerPath = '';
    showPdc = jest.fn().mockReturnValue(true);
}

class MockTranslocoService {
    getActiveLang = jest.fn().mockReturnValue('en');
    setFallbackLangForMissingTranslation = jest.fn(); // Add the missing method
    setDefaultLang = jest.fn(); // Mock setDefaultLang if needed
    isLang = jest.fn().mockReturnValue(true); // Mock isLang if needed
    setActiveLang = jest.fn(); // Add the missing setActiveLang method
}

// Concrete implementation of the abstract class for testing
@Injectable()
class TestProtectivedeviceSingleComponent extends ProtectivedeviceSingleBaseComponent {
    pdType = CircuitProtectionDeviceType.Ocpd;
    useCase: DeviceUseCase = {
        voltageLevel: VoltageLevel.LowVoltage,
        deviceType: DeviceType.Ocpd,
    } as DeviceUseCase;
}

describe('ProtectivedeviceSingleBaseComponent', () => {
    let component: TestProtectivedeviceSingleComponent;
    let protectivedeviceFacade: MockProtectivedeviceFacade;
    let navigationService: MockNavigationService;
    let gainsightHelperService: jest.Mocked<GainsightHelperService>;
    let uiConfigReaderService: jest.Mocked<UiConfigReaderService>;

    // Shared test constants
    const projectId = 'project1';
    const ownerId = 'owner1';
    const locationId = 'location1';

    beforeEach(() => {

        gainsightHelperService = {
          prepareGainsightWhenAccessModeExternal : jest.fn(),
          identifyGainsightUser: jest.fn(),
        } as unknown as jest.Mocked<GainsightHelperService>;

        uiConfigReaderService = {
          getUiConfig : jest.fn(),
          setClientConfiguration : jest.fn()
        } as unknown as jest.Mocked<UiConfigReaderService>;

        TestBed.configureTestingModule({
            providers: [
                { provide: ProtectivedeviceFacade, useClass: MockProtectivedeviceFacade },
                { provide: ProtectivedeviceSelectorNavigationService, useClass: MockNavigationService },
                { provide: TranslocoService, useClass: MockTranslocoService },
                { provide: GainsightHelperService, useValue: gainsightHelperService },
                { provide: UiConfigReaderService, useValue: uiConfigReaderService },
                {
                    provide: ActivatedRoute,
                    useValue: {
                      params: of({ projectId, ownerId, locationId }),
                      snapshot: {
                        paramMap: new Map([
                          ['projectId', 'testProject'],
                          ['ownerId', 'testOwner'],
                          ['locationId', 'testLocation'],
                          ['lang', 'en'],
                        ]),
                        queryParamMap: {
                          get: jest.fn((key: string) => {
                            if (key === 'lang') {
                              return 'en'; // Mock language parameter
                            }
                            return null;
                          }),
                        },
                      },
                    },
                  },
                TestProtectivedeviceSingleComponent, // Provide the concrete implementation
            ],
        });

        protectivedeviceFacade = TestBed.inject(ProtectivedeviceFacade) as unknown as MockProtectivedeviceFacade;
        navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService) as unknown as MockNavigationService;

        component = TestBed.inject(TestProtectivedeviceSingleComponent);
        component['_projectId'] = projectId;
        component['_ownerId'] = ownerId;
        component['_locationId'] = locationId;
    });

    it('should initialize and handle navigation action if action is Select', () => {
        component.ngOnInit();
        expect(protectivedeviceFacade.handleNavigationAction).toHaveBeenCalledWith(projectId, ownerId, locationId);
    });

    it('should initialize but not get combination options if action is not Select', () => {
        navigationService.action = NavigationServiceAction.NoAction;        
        component.ngOnInit();
        expect(protectivedeviceFacade.getCombinationOptions).not.toHaveBeenCalledWith(projectId, ownerId, locationId);
    });

    it('should show protective device if deviceCombinationEntity exists and showPdc returns true', () => {
        component['deviceCombinationEntity'] = {};
        expect(component.haveProtectiveDeviceCombo()).toBe(true);
    });

    it('should add a device when onAddDevice is called', () => {
        component.onAddDevice(CircuitProtectionDeviceType.Ocpd);
        expect(protectivedeviceFacade.addDevice).toHaveBeenCalledWith(projectId, ownerId, locationId, CircuitProtectionDeviceType.Ocpd);
    });

    it('should remove a device when onRemoveDevice is called', () => {
        component.onRemoveDevice(CircuitProtectionDeviceType.Ocpd);
        expect(protectivedeviceFacade.removeDevice).toHaveBeenCalledWith(projectId, ownerId, locationId,CircuitProtectionDeviceType.Ocpd);
    });

    it('onUpdateIsExemptFromEarthFaultSelectivityChecks should call protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks with correct arguments', () => {
      const deviceType = CircuitProtectionDeviceType.AddOnRcd;
      const event = { isExempt: true, deviceType: deviceType };
      component.onUpdateIsExemptFromEarthFaultSelectivityChecks(event);
      expect(protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks).toHaveBeenCalledWith(event.isExempt, event.deviceType);
    });

    it('should save cable protection when saveCableProtection is called', () => {
        component.saveCableProtection();
        expect(protectivedeviceFacade.applyCombinationChanges).toHaveBeenCalledWith(projectId, ownerId, locationId);
    });
});