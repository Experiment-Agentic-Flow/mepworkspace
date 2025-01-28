import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslocoTestingModule } from '@ngneat/transloco';
import { MeasurementSummaryComponent } from './measurement-summary.component';

describe('MeasurementSummaryComponent', () => {
  let component: MeasurementSummaryComponent;
  let fixture: ComponentFixture<MeasurementSummaryComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MeasurementSummaryComponent],
      providers: [],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MeasurementSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });
});
