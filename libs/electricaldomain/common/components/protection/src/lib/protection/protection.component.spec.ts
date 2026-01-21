import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CircuitProtectionDeviceType } from '../../../../../data-access/src/lib/common.models';
import { ProtectionComponent } from './protection.component';

describe('ProtectionComponent', () => {
  let component: ProtectionComponent;
  let fixture: ComponentFixture<ProtectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProtectionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectionComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should onAddDevice', () => {
    const addDevice = jest.spyOn(component.addDevice, 'emit');
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.onAddDevice(deviceType);
    expect(addDevice).toHaveBeenCalledWith(deviceType);
  });

  it('should onRemoveDevice', () => {
    const removeDevice = jest.spyOn(component.removeDevice, 'emit');
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.onRemoveDevice(deviceType);
    expect(removeDevice).toHaveBeenCalledWith(deviceType);
  });
});
