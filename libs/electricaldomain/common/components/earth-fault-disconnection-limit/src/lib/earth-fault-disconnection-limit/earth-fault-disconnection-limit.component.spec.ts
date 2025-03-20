import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EarthFaultDisconnectionLimitComponent } from './earth-fault-disconnection-limit.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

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
});
