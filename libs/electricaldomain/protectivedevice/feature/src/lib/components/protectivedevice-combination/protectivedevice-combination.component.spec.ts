import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { CircuitProtectionDeviceType } from '../../../../../../common/data-access/src/lib/common.models';
import { GainsightHelperService } from '../../../../../../common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { UiConfigReaderService } from '../../../../../../common/directives/src/lib/services/uiconfigreader.services';
import { applyCombinationChanges } from '../../../../../data-access/src/lib/+state/protectivedevice.actions';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceCombinationComponent } from './protectivedevice-combination.component';

jest.mock('../../../../../../../shared/platform/gainsight/util/src/lib/services/aptrinsic.service', () => ({
    AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../../shared/platform/mep-authenticate/data-access/src/lib/services/token-parser.service', () => ({
    TokenParserService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../../shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade', () => ({
    MepAuthenticateFacade: jest.fn().mockImplementation(() => ({
        authenticatedLogin: jest.fn()
    }))
}));
jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-account', () => ({
  GainsightAccount: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));


describe('ProtectivedeviceCombinationComponent', () => {
  let component: ProtectivedeviceCombinationComponent;
  let fixture: ComponentFixture<ProtectivedeviceCombinationComponent>;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let uiConfigReaderService: jest.Mocked<UiConfigReaderService>;
  let store: Store;
  let gainsightHelperService: jest.Mocked<GainsightHelperService>;

  // Shared test constants
  const projectId = 'projectId';
  const ownerId = 'ownerId';
  const locationId = 'locationId';

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      handleNavigationAction: jest.fn(),
      addDevice: jest.fn(),
      removeDevice: jest.fn(),
      updateIsExemptFromEarthFaultSelectivityChecks: jest.fn(),
    };

    gainsightHelperService = {
      prepareGainsightWhenAccessModeExternal : jest.fn(),
      identifyGainsightUser: jest.fn(),
    } as unknown as jest.Mocked<GainsightHelperService>
    uiConfigReaderService = {
      getUiConfig : jest.fn(),
      setClientConfiguration : jest.fn()
    } as unknown as jest.Mocked<UiConfigReaderService>;

    await TestBed.configureTestingModule({
      imports: [
        ProtectivedeviceCombinationComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ projectId: 'testProject', ownerId: 'testOwner', locationId: 'testLocation' }),
            snapshot: {
              paramMap: new Map([
                ['projectId', 'testProject'],
                ['ownerId', 'testOwner'],
                ['locationId', 'testLocation'],
                ['lang', 'en'],
              ]),
              queryParamMap: { get: () => 'en' },
            },
          },
        },
        provideZoneChangeDetection(),
        { provide: GainsightHelperService, useValue: gainsightHelperService },
        { provide: UiConfigReaderService, useValue: uiConfigReaderService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceCombinationComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    store = TestBed.inject(Store);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize -> handleNavigationAction', () => {
    const handleNavigationAction = jest.spyOn(protectivedeviceFacadeStub, 'handleNavigationAction');
    const projectId = 'testProject';
    const ownerId = 'testOwner';
    const locationId = 'testLocation';

    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;
    expect(handleNavigationAction).toHaveBeenCalledWith(projectId, ownerId, locationId);
  });

  it('should showPdc', () => {
    const showPdc = jest.spyOn(navigationService, 'showPdc');
    component.showPdc(undefined);
    expect(showPdc).toHaveBeenCalledWith(undefined);
  });

  it('should onAddDevice', () => {
    const addDevice = jest.spyOn(protectivedeviceFacadeStub, 'addDevice');
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.onAddDevice(deviceType);
    expect(addDevice).toHaveBeenCalledWith(projectId, ownerId, locationId, deviceType);
  });

  it('should onRemoveDevice', () => {
    const removeDevice = jest.spyOn(protectivedeviceFacadeStub, 'removeDevice');
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.onRemoveDevice(deviceType);
    expect(removeDevice).toHaveBeenCalledWith(projectId, ownerId, locationId, deviceType);
  });

  it('onUpdateIsExemptFromEarthFaultSelectivityChecks should call protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks with correct arguments', () => {
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    const event = { isExempt: true, deviceType: deviceType };
    component.onUpdateIsExemptFromEarthFaultSelectivityChecks(event);
    expect(protectivedeviceFacadeStub.updateIsExemptFromEarthFaultSelectivityChecks).toHaveBeenCalledWith(event.isExempt, event.deviceType);
  });

  it('should dispatch applyCombinationChanges with correct parameters', () => {
  const dispatchSpy = jest.spyOn(store, 'dispatch');
  const projectId = 'proj1';
  const ownerId = 'owner1';
  const locationId = 'loc1';

  component.saveProtectionDevice(projectId, ownerId, locationId);

  expect(dispatchSpy).toHaveBeenCalledWith(applyCombinationChanges({ projectId, ownerId, locationId }));
  });
});
