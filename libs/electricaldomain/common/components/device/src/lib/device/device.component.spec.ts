import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { getDeviceName } from '../../../../../data-access/src/lib/common.functions';
import { CircuitProtectionDeviceType, ProtectiveDevice } from '../../../../../data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { DeviceComponent } from './device.component';
import { EVENT_ED_PD_EDITOR } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

jest.mock('@hcworkspace/shared/platform/gainsight/util', () => ({
  AptrinsicService: jest.fn().mockImplementation(() => ({})),
}));

describe('DeviceComponent', () => {
  let component: DeviceComponent;
  let fixture: ComponentFixture<DeviceComponent>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
    protectivedeviceFacadeStub = {
      updateIsExemptFromEarthFaultSelectivityChecks: jest.fn(),
    };
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        DeviceComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        ProtectivedeviceSelectorNavigationService,
        provideZoneChangeDetection(),
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        { provide: AptrinsicService, useValue: aptrinsicService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DeviceComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call updateShowSpinner by means of effect when signal isDeviceAdded changed its value', () => {
    // Explanation for why we use component as any:
    // Short story: Access the private method (updateShowSpinner) directly using type assertions
    // Long story: (component as any) tells TypeScript to treat component as an object of type any.
    // This allows us to bypass TypeScript's access control checks and access private properties and methods.
    const updateShowSpinnerSpy = jest.spyOn(component as any, 'updateShowSpinner');

    // Change the value of the isDeviceAdded signal
    (component as any).isDeviceAdded.set(!(component as any).isDeviceAdded());

    // Short story: Trigger change detection to ensure the effect is executed
    // Long story: Trigger Angular's change detection mechanism and ensure that the component reacts to the change.
    // This is necessary because Angular's change detection does not automatically run after every property change;
    // it needs to be explicitly triggered.
    fixture.detectChanges();

    // updateShowSpinner was called by means of effect when signal isDeviceAdded changed its value.
    expect(updateShowSpinnerSpy).toHaveBeenCalled();
  });

  it('should ngOnInit', () => {
    component.device = null;
    component.ngOnInit();
    expect((component as any).isDeviceAdded()).toBe(false);

    component.device = {} as ProtectiveDevice;
    component.ngOnInit();
    expect((component as any).isDeviceAdded()).toBe(true);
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
    (component as any).isDeviceAdded.set(false);
    const deviceType = CircuitProtectionDeviceType.Ocpd;
    component.deviceType = deviceType;
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');

    component.switchClickOnOff(true);

    expect((component as any).isDeviceAdded()).toBe(true);
    expect(addDevice).toHaveBeenCalledWith(deviceType);
    expect(removeDevice).not.toHaveBeenCalled();
    expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_PD_EDITOR, {
      IsProtectiveDeviceOn: true,
      DeviceUIType: 'OCPD',
    });
  });

  it('should switchClickOnOff -> Off', () => {
    (component as any).isDeviceAdded.set(true);
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.deviceType = deviceType;
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');

    component.switchClickOnOff(false);

    expect((component as any).isDeviceAdded()).toBe(false);
    expect(addDevice).not.toHaveBeenCalled();
    expect(removeDevice).toHaveBeenCalledWith(deviceType);
    expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_PD_EDITOR, {
      IsProtectiveDeviceOn: false,
      DeviceUIType: 'RCD',
    });
  });

  it('should isCheckedOnOff', () => {
    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    (component as any).isDeviceAdded.set(false);
    let isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    (component as any).isDeviceAdded.set(false);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.ocpdHasRcd = true;
    (component as any).isDeviceAdded.set(true);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    (component as any).isDeviceAdded.set(false);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    component.ocpdHasAfdd = true;
    (component as any).isDeviceAdded.set(true);
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = false;
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    (component as any).isDeviceAdded.set(true);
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

  it('should showingDeviceDetailsIsRequired', () => {
    component.isDeviceMandatory = true;
    (component as any).isDeviceAdded.set(false);
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.ocpdHasRcd = true;
    component.ocpdHasAfdd = true;
    let showingDeviceDetailsIsRequired = (component as any).showingDeviceDetailsIsRequired();
    expect(showingDeviceDetailsIsRequired).toBe(true);

    component.isDeviceMandatory = false;
    showingDeviceDetailsIsRequired = (component as any).showingDeviceDetailsIsRequired();
    expect(showingDeviceDetailsIsRequired).toBe(false);

    (component as any).isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.AddOnRcd;
    showingDeviceDetailsIsRequired = (component as any).showingDeviceDetailsIsRequired();
    expect(showingDeviceDetailsIsRequired).toBe(false);

    (component as any).isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.AddOnAfdd;
    showingDeviceDetailsIsRequired = (component as any).showingDeviceDetailsIsRequired();
    expect(showingDeviceDetailsIsRequired).toBe(false);

    (component as any).isDeviceAdded.set(true);
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    showingDeviceDetailsIsRequired = (component as any).showingDeviceDetailsIsRequired();
    expect(showingDeviceDetailsIsRequired).toBe(true);
  });

  it('should showDeviceDetails', () => {
    // Unit tests for showingDeviceDetailsIsRequired are already present, so we can mock it here.
    jest.spyOn(component as any, 'showingDeviceDetailsIsRequired').mockReturnValue(true);
    // Unit tests for getDeviceName are already present, so we can mock it here.
    jest.spyOn(component, 'getDeviceName').mockReturnValue('M1 F1 T1 P1 42 A');
    (component as any).showSpinner = true;
    let showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(true);
    expect((component as any).showSpinner).toBe(false);

    (component as any).showSpinner = true;
    jest.spyOn(component, 'getDeviceName').mockReturnValue('');
    showDeviceDetails = component.showDeviceDetails();
    expect(showDeviceDetails).toBe(false);
    expect((component as any).showSpinner).toBe(true);
  });

  it('should shouldShowSpinner', () => {
    // Unit tests for showingDeviceDetailsIsRequired are already present, so we can mock it here.
    jest.spyOn(component as any, 'showingDeviceDetailsIsRequired').mockReturnValue(true);
    // Unit tests for getDeviceName are already present, so we can mock it here.
    jest.spyOn(component, 'getDeviceName').mockReturnValue('');
    let shouldShowSpinner = (component as any).shouldShowSpinner();
    expect(shouldShowSpinner).toBe(true);

    jest.spyOn(component, 'getDeviceName').mockReturnValue('M1 F1 T1 P1 42 A');
    shouldShowSpinner = (component as any).shouldShowSpinner();
    expect(shouldShowSpinner).toBe(false);
  });

  it('should updateShowSpinner -> do not set showSpinner to true if shouldShowSpinner returns false', () => {
    component.showSpinner = false;
    const shouldShowSpinnerSpy = jest.spyOn(component as any, 'shouldShowSpinner').mockReturnValue(false);

    (component as any).updateShowSpinner();

    expect(shouldShowSpinnerSpy).toHaveBeenCalled();
    expect(component.showSpinner).toBe(false);
  });

  // The fakeAsync function is needed in the test to handle asynchronous operations in a synchronous manner.
  // This is useful when we have code that relies on timers or other asynchronous mechanisms.
  // By using fakeAsync, we can control the passage of time within our test, making it easier to test and reason about asynchronous code.
  it('should  updateShowSpinner -> set showSpinner to true after SPINNER_DELAY ms if shouldShowSpinner returns true', fakeAsync(() => {
    component.showSpinner = false;
    const shouldShowSpinnerSpy = jest.spyOn(component as any, 'shouldShowSpinner').mockReturnValue(true);

    (component as any).updateShowSpinner();
    // Simulates the asynchronous passage of time for the timers in the fakeAsync zone.
    tick((component as any).SPINNER_DELAY);

    expect(shouldShowSpinnerSpy).toHaveBeenCalled();
    expect(component.showSpinner).toBe(true);

    // discardPeriodicTasks is called at the end to ensure that any periodic tasks created during the test are properly discarded.
    discardPeriodicTasks();
  }));

  it('should  updateShowSpinner -> set showSpinner to true after more than SPINNER_DELAY ms if shouldShowSpinner returns true', fakeAsync(() => {
    component.showSpinner = false;
    const shouldShowSpinnerSpy = jest.spyOn(component as any, 'shouldShowSpinner').mockReturnValue(true);

    (component as any).updateShowSpinner();
    tick((component as any).SPINNER_DELAY + 100);

    expect(shouldShowSpinnerSpy).toHaveBeenCalled();
    expect(component.showSpinner).toBe(true);

    discardPeriodicTasks();
  }));

  it('should updateShowSpinner -> do not set showSpinner to true after less than SPINNER_DELAY ms if shouldShowSpinner returns true', fakeAsync(() => {
    component.showSpinner = false;
    const shouldShowSpinnerSpy = jest.spyOn(component as any, 'shouldShowSpinner').mockReturnValue(true);

    (component as any).updateShowSpinner();
    tick((component as any).SPINNER_DELAY - 1);

    expect(shouldShowSpinnerSpy).toHaveBeenCalled();
    expect(component.showSpinner).toBe(false);

    discardPeriodicTasks();
  }));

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
      manufacturer: 'M1',
      family: 'F1',
      type: 'T1',
      protection: 'P1',
      rating: 42,
      isAutoRating: false,
    } as ProtectiveDevice;
    let deviceName = component.getDeviceName();
    let deviceNameFromCommon = getDeviceName(component.device, 'common.device.auto');
    expect(deviceName).toBe(deviceNameFromCommon);

    component.device.isAutoRating = true;
    deviceName = component.getDeviceName();
    deviceNameFromCommon = getDeviceName(component.device, 'common.device.auto');
    expect(deviceName).toBe(deviceNameFromCommon);
  });

  it('should changeDevice', () => {
    component.deviceType = CircuitProtectionDeviceType.Ocpd;
    component.changeDevice();
    expect(navigationService.deviceType).toBe(component.deviceType);
    expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_PD_EDITOR, {
      ChangeDeviceClicked: 'Clicked',
    });
  });

  describe('device input setter/getter', () => {
    it('should set deviceValue and isDeviceAdded correctly when device is set to null', () => {
      component.device = null;
      expect((component as any).deviceValue).toBeNull();
      expect((component as any).isDeviceAdded()).toBe(false);
    });

    it('should set deviceValue and isDeviceAdded correctly when device is set to a ProtectiveDevice', () => {
      const mockDevice = {} as ProtectiveDevice;
      component.device = mockDevice;
      expect((component as any).deviceValue).toBe(mockDevice);
      expect((component as any).isDeviceAdded()).toBe(true);
    });

    it('should get deviceValue via device getter', () => {
      const mockDevice = {} as ProtectiveDevice;
      component.device = mockDevice;
      expect(component.device).toBe(mockDevice);

      component.device = null;
      expect(component.device).toBeNull();
    });
  });

  describe('isExemptFromEarthFaultSelectivityChecks getter', () => {
    it('should return false if deviceValue is null', () => {
      component.device = null;
      expect(component.isExemptFromEarthFaultSelectivityChecks).toBe(false);
    });

    it('should return false if deviceValue.isExemptFromEarthFaultSelectivityChecks is undefined', () => {
      component.device = {} as ProtectiveDevice;
      expect(component.isExemptFromEarthFaultSelectivityChecks).toBe(false);
    });

    it('should return true if deviceValue.isExemptFromEarthFaultSelectivityChecks is true', () => {
      component.device = { isExemptFromEarthFaultSelectivityChecks: true } as ProtectiveDevice;
      expect(component.isExemptFromEarthFaultSelectivityChecks).toBe(true);
    });

    it('should return false if deviceValue.isExemptFromEarthFaultSelectivityChecks is false', () => {
      component.device = { isExemptFromEarthFaultSelectivityChecks: false } as ProtectiveDevice;
      expect(component.isExemptFromEarthFaultSelectivityChecks).toBe(false);
    });
  });

  describe('onUpdateIsExemptFromEarthFaultSelectivityChecks', () => {
    it('should do nothing if deviceValue is null', () => {
      component.device = null;
      const emitSpy = jest.spyOn(component.updateIsExemptFromEarthFaultSelectivityChecks, 'emit');

      component.onUpdateIsExemptFromEarthFaultSelectivityChecks(true);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
    });

    it('should emit updateIsExemptFromEarthFaultSelectivityChecks and call aptrinsicTrack with correct payload when deviceValue is set and isAutoRating is false', () => {
      const deviceType = CircuitProtectionDeviceType.AddOnRcd;
      component.deviceType = deviceType;
      component.calculatedNominalRating = 42;
      component.device = {
        manufacturer: 'M1',
        family: 'F1',
        type: 'T1',
        protection: 'P1',
        rating: 99,
        isAutoRating: false,
      } as ProtectiveDevice;
      const emitSpy = jest.spyOn(component.updateIsExemptFromEarthFaultSelectivityChecks, 'emit');

      component.onUpdateIsExemptFromEarthFaultSelectivityChecks(true);

      expect(emitSpy).toHaveBeenCalledWith({ isExempt: true, deviceType: deviceType });
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_EDITOR,
        expect.objectContaining({
          SelectedRCD: expect.stringContaining('M1 F1 T1 P1'),
        })
      );
    });

    it('should use calculatedNominalRating when isAutoRating is true', () => {
      const deviceType = CircuitProtectionDeviceType.AddOnRcd;
      component.deviceType = deviceType;
      component.calculatedNominalRating = 123;
      component.device = {
        manufacturer: 'M2',
        family: 'F2',
        type: 'T2',
        protection: 'P2',
        rating: 88,
        isAutoRating: true,
      } as ProtectiveDevice;
      const emitSpy = jest.spyOn(component.updateIsExemptFromEarthFaultSelectivityChecks, 'emit');

      component.onUpdateIsExemptFromEarthFaultSelectivityChecks(false);

      expect(emitSpy).toHaveBeenCalledWith({ isExempt: false, deviceType: deviceType });
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_EDITOR,
        expect.objectContaining({
          SelectedRCD: expect.stringContaining('M2 F2 T2 P2 common.device.auto (123 A)'),
          IsExemptedFromEarthFaultSelectivityChecks: false,
        })
      );
    });
  });
});
