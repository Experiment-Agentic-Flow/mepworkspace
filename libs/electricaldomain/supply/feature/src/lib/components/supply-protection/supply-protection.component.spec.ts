import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { CircuitProtectionDeviceType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { SupplyProtectionComponent } from './supply-protection.component';

describe('SupplyProtectionComponent', () => {
  let component: SupplyProtectionComponent;
  let fixture: ComponentFixture<SupplyProtectionComponent>;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: ProtectivedeviceSelectorNavigationService;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      handleNavigationAction: jest.fn(),
      addDevice: jest.fn()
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

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

    component.projectId = projectId;
    component.supplyId = supplyId;
    component.locationId = locationId;

    component.onAddDevice(CircuitProtectionDeviceType.AddOnRcd);
    expect(addDevice).toHaveBeenCalledWith(projectId, supplyId, locationId, CircuitProtectionDeviceType.AddOnRcd);
  });
});