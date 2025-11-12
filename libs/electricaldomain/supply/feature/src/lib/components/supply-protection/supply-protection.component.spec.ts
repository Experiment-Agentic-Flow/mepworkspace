import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { CircuitProtectionDeviceType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { Subscription } from 'rxjs';
import { SupplyProtectionComponent } from './supply-protection.component';

describe('SupplyProtectionComponent', () => {
  let component: SupplyProtectionComponent;
  let fixture: ComponentFixture<SupplyProtectionComponent>;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let saveService: ProtectivedeviceSaveService;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      handleNavigationAction: jest.fn(),
      applyCombinationChanges: jest.fn(),
      addDevice: jest.fn(),
      removeDevice: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        SupplyProtectionComponent,
        RouterModule.forRoot([])
      ],
      providers: [
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyProtectionComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    saveService = TestBed.inject(ProtectivedeviceSaveService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.subscriptions.length).toBe(1);
  });

  it('should ngOnInit -> handleNavigationAction', () => {
    const handleNavigationAction = jest.spyOn(protectivedeviceFacadeStub, 'handleNavigationAction');
    const projectId = 'projectId';
    const supplyId = 'supplyId';
    const locationId = 'locationId';

    component.projectId = projectId;
    component.supplyId = supplyId;
    component.locationId = locationId;

    component.ngOnInit()
    expect(handleNavigationAction).toHaveBeenCalledWith(projectId, supplyId, locationId);
  });

  it('should ngOnInit -> saveService', () => {
    const saveSupplyProtection = jest.spyOn(component, 'saveSupplyProtection');
    saveService.saveProtectionEvent.next();
    expect(saveSupplyProtection).toHaveBeenCalled();
  });

  it('should unsubscribe from subscription on ngOnDestroy', () => {
    const subscription = new Subscription();
    component.subscriptions.push(subscription);
    const unsubscribeSpy = jest.spyOn(subscription, 'unsubscribe');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should showPdc', () => {
    const showPdc = jest.spyOn(navigationService, 'showPdc');
    component.showPdc(undefined);
    expect(showPdc).toHaveBeenCalledWith(undefined);
  });

  it('should onAddDevice', () => {
    const addDevice = jest.spyOn(protectivedeviceFacadeStub, 'addDevice');
    const projectId = 'projectId';
    const supplyId = 'supplyId';
    const locationId = 'locationId';
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.projectId = projectId;
    component.supplyId = supplyId;
    component.locationId = locationId;

    component.onAddDevice(deviceType);
    expect(addDevice).toHaveBeenCalledWith(projectId, supplyId, locationId, deviceType);
  });

  it('should onRemoveDevice', () => {
    const removeDevice = jest.spyOn(protectivedeviceFacadeStub, 'removeDevice');
    const projectId = 'projectId';
    const supplyId = 'supplyId';
    const locationId = 'locationId';
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.projectId = projectId;
    component.supplyId = supplyId;
    component.locationId = locationId;

    component.onRemoveDevice(deviceType);
    expect(removeDevice).toHaveBeenCalledWith(projectId, supplyId, locationId, deviceType);
  });

  it('should saveSupplyProtection', () => {
    const applyCombinationChanges = jest.spyOn(protectivedeviceFacadeStub, 'applyCombinationChanges');
    const projectId = 'projectId';
    const supplyId = 'supplyId';
    const locationId = 'locationId';

    component.projectId = projectId;
    component.supplyId = supplyId;
    component.locationId = locationId;

    component.saveSupplyProtection();
    expect(applyCombinationChanges).toHaveBeenCalledWith(projectId, supplyId, locationId);
  });
});