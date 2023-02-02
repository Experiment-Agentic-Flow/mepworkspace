import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryGridComponent } from './job-management-summary-grid.component';

describe('JobManagementSummaryGridComponent', () => {
  let component: JobManagementSummaryGridComponent;
  let fixture: ComponentFixture<JobManagementSummaryGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [JobManagementSummaryGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobManagementSummaryGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('get jobs', () => {
    spyOn(component, 'getJobs').and.callThrough();
    component.getJobs();
    expect(component.getJobs).toHaveBeenCalled();
  });

  it('open popup', () => {
    spyOn(component, 'onJobImport').and.callThrough();
    component.onJobImport();
    expect(component.onJobImport).toHaveBeenCalled();
  });
});
