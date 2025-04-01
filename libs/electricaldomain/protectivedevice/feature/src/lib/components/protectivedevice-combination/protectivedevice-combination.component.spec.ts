import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { CircuitProtectionDeviceType } from '../../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceCombinationComponent } from './protectivedevice-combination.component';
import { UiConfigReaderService } from '../../../../../../common/directives/src/lib/services/uiconfigreader.services';

describe('ProtectivedeviceCombinationComponent', () => {
  let component: ProtectivedeviceCombinationComponent;
  let fixture: ComponentFixture<ProtectivedeviceCombinationComponent>;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let uiconfigService: UiConfigReaderService;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      handleNavigationAction: jest.fn(),
      addDevice: jest.fn(),
      removeDevice: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceCombinationComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [{ provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
      provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceCombinationComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    uiconfigService = TestBed.inject(UiConfigReaderService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ngOnInit -> handleNavigationAction', () => {
    const handleNavigationAction = jest.spyOn(protectivedeviceFacadeStub, 'handleNavigationAction');
    const projectId = 'projectId';
    const ownerId = 'ownerId';
    const locationId = 'locationId';

    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.ngOnInit()
    expect(handleNavigationAction).toHaveBeenCalledWith(projectId, ownerId, locationId);
  });

  it('should showPdc', () => {
    const showPdc = jest.spyOn(navigationService, 'showPdc');
    component.showPdc(undefined);
    expect(showPdc).toHaveBeenCalledWith(undefined);
  });

  it('should onAddDevice', () => {
    const addDevice = jest.spyOn(protectivedeviceFacadeStub, 'addDevice');
    const projectId = 'projectId';
    const ownerId = 'ownerId';
    const locationId = 'locationId';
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

    component.onRemoveDevice(deviceType);
    expect(removeDevice).toHaveBeenCalledWith(deviceType);
  });
});
