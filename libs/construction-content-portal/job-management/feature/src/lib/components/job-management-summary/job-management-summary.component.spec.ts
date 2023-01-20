import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryComponent } from './job-management-summary.component';

describe('JobManagementSummaryComponent', () => {
  let component: JobManagementSummaryComponent;
  let fixture: ComponentFixture<JobManagementSummaryComponent>;

  beforeEach(waitForAsync(() => {
     TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule
      ],
      declarations: [ JobManagementSummaryComponent ],
      providers: [
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobManagementSummaryComponent);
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

  it('should opens subjobs dropdown', () => {
    let job = {
      id: "1",
      name: "ajob1",
      mfr: "720197",
      status: "Header mapping",
      priority: "Low",
      assignee: "John Doe",
      lastUpdated: "01/01/2023",
      hasSubJobs: false
    }
    spyOn(component, 'subJobDropdown').and.callThrough();
    component.subJobDropdown(job);
    expect(job.hasSubJobs).toBeTruthy();
    expect(component.subJobDropdown).toHaveBeenCalled();
   });

});
