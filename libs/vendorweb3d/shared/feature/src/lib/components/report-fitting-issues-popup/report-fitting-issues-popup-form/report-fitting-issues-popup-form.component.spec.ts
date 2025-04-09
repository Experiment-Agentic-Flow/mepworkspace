import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFittingIssuesPopupFormComponent } from './report-fitting-issues-popup-form.component';

describe('ReportFittingIssuesPopupFormComponent', () => {
  let component: ReportFittingIssuesPopupFormComponent;
  let fixture: ComponentFixture<ReportFittingIssuesPopupFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReportFittingIssuesPopupFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportFittingIssuesPopupFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
