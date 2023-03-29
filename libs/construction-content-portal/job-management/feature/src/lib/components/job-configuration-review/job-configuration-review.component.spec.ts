import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { JobConfigurationReviewComponent } from './job-configuration-review.component';

describe('JobConfigurationReviewComponent', () => {
  let component: JobConfigurationReviewComponent;
  let fixture: ComponentFixture<JobConfigurationReviewComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleJobConfigReviewDialog: () => {},
      handleConfirmationDialog:() => {},
      isJobConfigReviewDialogVisible$: of({
        name: "Signify",
        flag: true,
        jobConfigReviewData: [
          {
          id: 1,
          propertyGroup: null,
          importedFileHeader: 'UPC',
          sampleValue: '1223',
          mappedTo: 'UPC',
          businessRule: 'Rule 1',
          notes: null,
          mapStatus: 'User Input',
          approvalStatus: 'Approved',
        },
        {
          id: 2,
          propertyGroup: null,
          importedFileHeader: 'UPC',
          sampleValue: '1223',
          mappedTo: 'UPC',
          businessRule: 'Rule 1',
          notes: null,
          mapStatus: 'Suggested Map',
          approvalStatus: 'Not Approved',
        }
      ]
      }),
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [JobConfigurationReviewComponent],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close job config dialog', () => {
    spyOn(component, 'onJobConfigReviewDialogClose').and.callThrough();
    component.onJobConfigReviewDialogClose();
    expect(component.onJobConfigReviewDialogClose).toHaveBeenCalled();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });

  it('should return approval button flag', () => {
    spyOn(component, 'receiveApprovalStatusValue').and.callThrough();
    component.receiveApprovalStatusValue();
    expect(component.receiveApprovalStatusValue).toHaveBeenCalled();
  });

});
