import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DeviceType, VoltageLevel } from '../../../../../data-access/src/lib/common.models';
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

  it('should lvOcpdUseCase', () => {
    let lvOcpdUseCase = component.lvOcpdUseCase();
    expect(lvOcpdUseCase.voltageLevel).toBe(VoltageLevel.LowVoltage);
    expect(lvOcpdUseCase.deviceType).toBe(DeviceType.Ocpd);
  });

  it('should lvRcdUseCase', () => {
    let lvRcdUseCase = component.lvRcdUseCase();
    expect(lvRcdUseCase.voltageLevel).toBe(VoltageLevel.LowVoltage);
    expect(lvRcdUseCase.deviceType).toBe(DeviceType.Rcd);
  });
});
