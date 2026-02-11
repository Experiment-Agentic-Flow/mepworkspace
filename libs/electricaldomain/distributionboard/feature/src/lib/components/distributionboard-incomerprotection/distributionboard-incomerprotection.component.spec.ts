import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { CircuitProtectionDeviceType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { Subscription } from 'rxjs';
import { DistributionBoardIncomerProtectionComponent } from './distributionboard-incomerprotection.component';

describe('DistributionBoardIncomerProtectionComponent', () => {
  let component: DistributionBoardIncomerProtectionComponent;
  let fixture: ComponentFixture<DistributionBoardIncomerProtectionComponent>;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: jest.Mocked<ProtectivedeviceSelectorNavigationService>;
  let saveService: jest.Mocked<ProtectivedeviceSaveService>;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      handleNavigationAction: jest.fn(),
      applyCombinationChanges: jest.fn(),
      addDevice: jest.fn(),
      removeDevice: jest.fn(),
      updateIsExemptFromEarthFaultSelectivityChecks: jest.fn(),
    };
    const mockService = {
      saveProtectionEvent: new EventEmitter<void>()
    };

    saveService = mockService as unknown as jest.Mocked<ProtectivedeviceSaveService>;
    navigationService = { showPdc: jest.fn() } as unknown as jest.Mocked<ProtectivedeviceSelectorNavigationService>;

    await TestBed.configureTestingModule({
      imports: [
        DistributionBoardIncomerProtectionComponent,
        RouterModule.forRoot([])
      ],
      providers: [
        { provide: ProtectivedeviceFacade, useFactory: () => protectivedeviceFacadeStub },
        { provide: ProtectivedeviceSaveService, useValue: saveService },
        { provide: ProtectivedeviceSelectorNavigationService, useValue: navigationService },
        provideMockStore(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardIncomerProtectionComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.subscriptions.length).toBe(1);
  });

  it('should ngOnInit -> handleNavigationAction', () => {
    const projectId = 'projectId';
    const dbId = 'dbId';
    const locationId = 'locationId';

    component.projectId = projectId;
    component.dbId = dbId;
    component.locationId = locationId;

    component.ngOnInit()
    expect(protectivedeviceFacadeStub.handleNavigationAction).toHaveBeenCalledWith(projectId, dbId, locationId);
  });

  it('should ngOnInit -> saveService', () => {
    component.saveDbIncomerProtection = jest.fn();

    saveService.saveProtectionEvent.next();
    expect(component.saveDbIncomerProtection).toHaveBeenCalled();
  });

  it('should unsubscribe from subscription on ngOnDestroy', () => {
    const subscription = new Subscription();
    component.subscriptions.push(subscription);
    subscription.unsubscribe = jest.fn();

    component.ngOnDestroy();
    expect(subscription.unsubscribe).toHaveBeenCalled();
  });

  it('should showPdc', () => {
    component.showPdc(undefined);
    expect(navigationService.showPdc).toHaveBeenCalledWith(undefined);
  });

  it('should onAddDevice', () => {
    const projectId = 'projectId';
    const dbId = 'dbId';
    const locationId = 'locationId';
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.projectId = projectId;
    component.dbId = dbId;
    component.locationId = locationId;

    component.onAddDevice(deviceType);
    expect(protectivedeviceFacadeStub.addDevice).toHaveBeenCalledWith(projectId, dbId, locationId, deviceType);
  });

  it('should onRemoveDevice', () => {
    const projectId = 'projectId';
    const dbId = 'dbId';
    const locationId = 'locationId';
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.projectId = projectId;
    component.dbId = dbId;
    component.locationId = locationId;

    component.onRemoveDevice(deviceType);

    expect(protectivedeviceFacadeStub.removeDevice).toHaveBeenCalledWith(projectId, dbId, locationId, deviceType);
  });

  it('onUpdateIsExemptFromEarthFaultSelectivityChecks should call protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks with correct arguments', () => {
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    const event = { isExempt: true, deviceType: deviceType };
    component.onUpdateIsExemptFromEarthFaultSelectivityChecks(event);
    expect(protectivedeviceFacadeStub.updateIsExemptFromEarthFaultSelectivityChecks).toHaveBeenCalledWith(event.isExempt, event.deviceType);
  });

  it('should saveDbIncomerProtection', () => {
    const projectId = 'projectId';
    const dbId = 'dbId';
    const locationId = 'locationId';

    component.projectId = projectId;
    component.dbId = dbId;
    component.locationId = locationId;

    component.saveDbIncomerProtection();
    expect(protectivedeviceFacadeStub.applyCombinationChanges).toHaveBeenCalledWith(projectId, dbId, locationId);
  });
});