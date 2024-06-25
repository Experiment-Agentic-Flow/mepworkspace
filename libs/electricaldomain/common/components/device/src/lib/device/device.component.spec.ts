import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ProtectiveDevice } from '../../../../../data-access/src/lib/common.models';
import { DeviceComponent } from './device.component';
import { RouterModule } from '@angular/router';

describe('DeviceComponent', () => {
  let component: DeviceComponent;
  let fixture: ComponentFixture<DeviceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DeviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should switchClickOnOff', () => {
    component.isDeviceAdded = false;

    component.switchClickOnOff(true);
    expect(component.isDeviceAdded).toBe(true);

    component.switchClickOnOff(false);
    expect(component.isDeviceAdded).toBe(false);
  });

  it('should isCheckedOnOff', () => {
    component.isDeviceMandatory = false;
    component.isDeviceAdded = false;
    let isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(false);

    component.isDeviceMandatory = true;
    component.isDeviceAdded = false;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);

    component.isDeviceMandatory = false;
    component.isDeviceAdded = true;
    isCheckedOnOff = component.isCheckedOnOff();
    expect(isCheckedOnOff).toBe(true);
  });

  it('should isDisabledOnOff', () => {
    component.isDeviceMandatory = false;
    let isDisabledOnOff = component.isDisabledOnOff();
    expect(isDisabledOnOff).toBe(false);

    component.isDeviceMandatory = true;
    isDisabledOnOff = component.isDisabledOnOff();
    expect(isDisabledOnOff).toBe(true);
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
});
