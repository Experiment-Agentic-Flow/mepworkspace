import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';

import { JobConfigurationComponent } from './job-configuration.component';

describe('JobConfigurationComponent', () => {
  let component: JobConfigurationComponent;
  let fixture: ComponentFixture<JobConfigurationComponent>;

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {}
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [ JobConfigurationComponent ],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
