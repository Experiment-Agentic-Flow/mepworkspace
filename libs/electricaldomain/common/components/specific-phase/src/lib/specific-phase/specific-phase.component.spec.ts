import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpecificPhaseComponent } from './specific-phase.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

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
    }).compileComponents();

    fixture = TestBed.createComponent(SpecificPhaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
