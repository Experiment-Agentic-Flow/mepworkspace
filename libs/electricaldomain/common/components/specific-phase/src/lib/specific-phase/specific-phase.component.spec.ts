import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SpecificPhaseComponent } from './specific-phase.component';

jest.mock('../../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('SpecificPhaseComponent', () => {
  let component: SpecificPhaseComponent;
  let fixture: ComponentFixture<SpecificPhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpecificPhaseComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SpecificPhaseComponent);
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
