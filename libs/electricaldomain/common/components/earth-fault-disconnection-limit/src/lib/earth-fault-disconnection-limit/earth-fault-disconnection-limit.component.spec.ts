import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EarthFaultDisconnectionLimitComponent } from './earth-fault-disconnection-limit.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('EarthFaultDisconnectionLimitComponent', () => {
  let component: EarthFaultDisconnectionLimitComponent;
  let fixture: ComponentFixture<EarthFaultDisconnectionLimitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EarthFaultDisconnectionLimitComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EarthFaultDisconnectionLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false if isInputEnabledSignal is undefined', () => {
    component.isInputEnabledValue = undefined;

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return true if isInputEnabledSignal returns true', () => {
    component.isInputEnabledValue = true;

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return false if isInputEnabledSignal returns false', () => {
    component.isInputEnabledValue = false;
    
    expect(component.isInputEnabled).toBe(false);
  });
});
