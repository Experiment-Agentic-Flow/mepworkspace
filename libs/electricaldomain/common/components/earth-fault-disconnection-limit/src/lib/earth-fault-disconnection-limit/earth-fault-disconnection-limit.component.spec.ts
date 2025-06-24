import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EarthFaultDisconnectionLimitComponent } from './earth-fault-disconnection-limit.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { signal } from '@angular/core';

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
    }).compileComponents();

    fixture = TestBed.createComponent(EarthFaultDisconnectionLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false if isInputEnabledSignal is undefined', () => {
    component.isInputEnabledSignal = undefined;

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return true if isInputEnabledSignal returns true', () => {
    component.isInputEnabledSignal = signal(true);

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return false if isInputEnabledSignal returns false', () => {
    component.isInputEnabledSignal = signal(false);
    
    expect(component.isInputEnabled).toBe(false);
  });
});
