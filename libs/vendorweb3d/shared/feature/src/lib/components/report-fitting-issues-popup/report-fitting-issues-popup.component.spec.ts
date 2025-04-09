import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFittingIssuesPopupComponent } from './report-fitting-issues-popup.component';

describe('ReportFittingIssuesPopupComponent', () => {
  let component: ReportFittingIssuesPopupComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportFittingIssuesPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
