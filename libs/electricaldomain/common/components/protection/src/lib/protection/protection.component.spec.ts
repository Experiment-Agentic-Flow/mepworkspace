import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CircuitProtectionDeviceType, DeviceType, VoltageLevel } from '../../../../../data-access/src/lib/common.models';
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
});
