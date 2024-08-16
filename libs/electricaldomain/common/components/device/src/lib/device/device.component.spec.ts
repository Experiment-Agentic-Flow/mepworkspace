import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CircuitProtectionDeviceType, ProtectiveDevice } from '../../../../../data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { DeviceComponent } from './device.component';

describe('DeviceComponent', () => {
  let component: DeviceComponent;
  let fixture: ComponentFixture<DeviceComponent>;
  let navigationService: ProtectivedeviceSelectorNavigationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        }),
      ],
      providers: [ProtectivedeviceSelectorNavigationService]
    }).compileComponents();

    fixture = TestBed.createComponent(DeviceComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ngOnInit', () => {
    component.device = null;
    component.ngOnInit();
    expect(component.isDeviceAdded).toBe(false);

    component.device = {} as ProtectiveDevice;
    component.ngOnInit();
    expect(component.isDeviceAdded).toBe(true);
  });

  it('should showDevice', () => {
    let showDevice = component.showDevice();
    // isDeviceMandatory is undefined;  
    expect(showDevice).toBe(false);

    component.isDeviceMandatory = true;
    showDevice = component.showDevice();
    // device is undefined;  
    expect(showDevice).toBe(false);

    component.device = {} as ProtectiveDevice;
    showDevice = component.showDevice();
    expect(showDevice).toBe(true);
  });

  it('should switchClickOnOff -> On', () => {
    component.isDeviceAdded = false;
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.deviceType = deviceType;
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');

    component.switchClickOnOff(true);
    expect(component.isDeviceAdded).toBe(true);
    expect(addDevice).toHaveBeenCalledWith(deviceType);
    expect(removeDevice).not.toHaveBeenCalled();
  });

  it('should switchClickOnOff -> Off', () => {
    component.isDeviceAdded = true;
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.deviceType = deviceType;
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');

    component.switchClickOnOff(false);
    expect(component.isDeviceAdded).toBe(false);
    expect(addDevice).not.toHaveBeenCalled();
    expect(removeDevice).toHaveBeenCalledWith(deviceType);
  });

  it('should isCheckedOnOff', () => {
    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded = false;
    let isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded = false;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded = true;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    component.isDeviceAdded = false;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    component.isDeviceAdded = true;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded = true;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);
  });

  it('should isDisabledOnOff', () => {
    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    let isDisabledOnOff = component.isDisabledOnOff();
    expect(isDisabledOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    isDisabledOnOff = component.isDisabledOnOff();
    expect(isDisabledOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    isDisabledOnOff = component.isDisabledOnOff();
    expect(isDisabledOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    isDisabledOnOff = component.isDisabledOnOff();
    expect(isDisabledOnOff).toBe(true);
  });

  it('should showDeviceDetails', () => {
    component.isDeviceMandatory = true;
    component.isDeviceAdded = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    let showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(true);

    component.isDeviceMandatory = false;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.isDeviceAdded = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.isDeviceAdded = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.isDeviceAdded = true;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(true);
  });

  it('should rcdCannotBeSelected', () => {
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = false;
    let rcdCannotBeSelected = component.rcdCannotBeSelected();
    expect(rcdCannotBeSelected).toBe(false);

    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = false;
    rcdCannotBeSelected = component.rcdCannotBeSelected();
    expect(rcdCannotBeSelected).toBe(false);

    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    rcdCannotBeSelected = component.rcdCannotBeSelected();
    expect(rcdCannotBeSelected).toBe(true);
  });

  it('should afddCannotBeSelected', () => {
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasAfdd = false;
    let afddCannotBeSelected = component.afddCannotBeSelected();
    expect(afddCannotBeSelected).toBe(false);

    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = false;
    afddCannotBeSelected = component.afddCannotBeSelected();
    expect(afddCannotBeSelected).toBe(false);

    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    afddCannotBeSelected = component.afddCannotBeSelected();
    expect(afddCannotBeSelected).toBe(true);
  });

  it('should getDeviceName', () => {
    component.device = null;
    let getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("");

    component.device = {
      manufacturer: null,
      family: null,
      type: null,
      protection: null,
      rating: 42,
      isAutoRating: false
    } as ProtectiveDevice;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("42 A");

    component.device.manufacturer = "M1";
    component.device.family = "F1";
    component.device.type = "T1";
    component.device.protection = "P1";
    component.device.isAutoRating = false;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("M1 F1 T1 P1 42 A");

    component.device.manufacturer = null;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("F1 T1 P1 42 A");

    component.device.family = null;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("T1 P1 42 A");

    component.device.type = null;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("P1 42 A");

    component.device.protection = null;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("42 A");

    component.device.isAutoRating = true;
    getDeviceName = component.getDeviceName();
    expect(getDeviceName).toBe("common.device.auto");
  });

  it('should changeDevice', () => {
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.projectId = "projectId";
    component.ownerId = "ownerId";
    component.locationId = "locationId";

    component.changeDevice();
    expect(navigationService.deviceType).toBe(component.deviceType);
  });
});
