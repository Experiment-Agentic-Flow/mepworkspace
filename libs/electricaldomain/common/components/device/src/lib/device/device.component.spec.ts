import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { getDeviceName } from '../../../../../data-access/src/lib/common.functions';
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
    expect(component.isDeviceAdded()).toBe(false);

    component.device = {} as ProtectiveDevice;
    component.ngOnInit();
    expect(component.isDeviceAdded()).toBe(true);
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
    component.isDeviceAdded.set(false);
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.deviceType = deviceType;
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');

    component.switchClickOnOff(true);
    expect(component.isDeviceAdded()).toBe(true);
    expect(addDevice).toHaveBeenCalledWith(deviceType);
    expect(removeDevice).not.toHaveBeenCalled();
  });

  it('should switchClickOnOff -> Off', () => {
    component.isDeviceAdded.set(true);
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.deviceType = deviceType;
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');

    component.switchClickOnOff(false);
    expect(component.isDeviceAdded()).toBe(false);
    expect(addDevice).not.toHaveBeenCalled();
    expect(removeDevice).toHaveBeenCalledWith(deviceType);
  });

  it('should isCheckedOnOff', () => {
    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded.set(false);
    let isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded.set(false);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded.set(true);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    component.isDeviceAdded.set(false);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    component.isDeviceAdded.set(true);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.isDeviceAdded.set(true);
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
    component.device = {
      manufacturer: "M1",
      family: "F1",
      type: "T1",
      protection: "P1",
      rating: 42,
      isAutoRating: false
    } as ProtectiveDevice;
    component.isDeviceMandatory = true;
    component.isDeviceAdded.set(false);
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    let showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(true);

    component.device = null;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.device = {
      manufacturer: "M1",
      family: "F1",
      type: "T1",
      protection: "P1",
      rating: 42,
      isAutoRating: false
    } as ProtectiveDevice;
    component.isDeviceMandatory = false;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);

    component.isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(true);
  });

  it('should shouldShowSpinner', () => {
    component.device = null;
    component.isDeviceMandatory = true;
    component.isDeviceAdded.set(false);
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    let shouldShowSpinner = component.shouldShowSpinner();
    expect(shouldShowSpinner).toBe(true);

    component.device = {
      manufacturer: "M1",
      family: "F1",
      type: "T1",
      protection: "P1",
      rating: 42,
      isAutoRating: false
    } as ProtectiveDevice;
    shouldShowSpinner = component.shouldShowSpinner();
    expect(shouldShowSpinner).toBe(false);

    component.device = null;
    component.isDeviceMandatory = false;
    shouldShowSpinner = component.shouldShowSpinner();
    expect(shouldShowSpinner).toBe(false);

    component.isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    shouldShowSpinner = component.shouldShowSpinner();
    expect(shouldShowSpinner).toBe(false);

    component.isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    shouldShowSpinner = component.shouldShowSpinner();
    expect(shouldShowSpinner).toBe(false);

    component.isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    shouldShowSpinner = component.shouldShowSpinner();
    expect(shouldShowSpinner).toBe(true);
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
    component.device = {
      manufacturer: "M1",
      family: "F1",
      type: "T1",
      protection: "P1",
      rating: 42,
      isAutoRating: false
    } as ProtectiveDevice;
    let deviceName = component.getDeviceName();
    let deviceNameFromCommon = getDeviceName(component.device, "common.device.auto");
    expect(deviceName).toBe(deviceNameFromCommon);

    component.device.isAutoRating = true;
    deviceName = component.getDeviceName();
    deviceNameFromCommon = getDeviceName(component.device, "common.device.auto");
    expect(deviceName).toBe(deviceNameFromCommon);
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
