import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertsReportComponent } from './alerts-report.component';

describe('AlertsReportComponent', () => {
  let component: AlertsReportComponent;
  let fixture: ComponentFixture<AlertsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertsReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
