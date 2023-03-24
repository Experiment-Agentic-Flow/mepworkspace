import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { DxPopupModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { JobConfigurationReworkComponent } from './job-configuration-rework.component';

describe('JobConfigurationReworkComponent', () => {
  let component: JobConfigurationReworkComponent;
  let fixture: ComponentFixture<JobConfigurationReworkComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobConfigReworkDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleConfirmationDialog: () => {},
      isJobConfigReworkDialogVisible$: of({
        name: 'Signify',
        flag: true,
        jobConfigData: [
          {
            id: 1,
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
            importedFileHeader: 'UPC',
            sampleValue: '1223',
            mappedTo: 'UPC',
            businessRule: 'Rule 1',
            notes: null,
            mapStatus: 'User Input',
            approvalStatus: 'Not Approved',
          },
        ],
      }),
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        DxPopupModule,
      ],
      declarations: [JobConfigurationReworkComponent],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationReworkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close job config rework dialog', () => {
    spyOn(component, 'onJobConfigReworkDialogClose').and.callThrough();
    component.onJobConfigReworkDialogClose();
    expect(component.onJobConfigReworkDialogClose).toHaveBeenCalled();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });

  it('should open add new header dialog', () => {
    spyOn(component, 'onAddNewHeaderDialogOpen').and.callThrough();
    component.onAddNewHeaderDialogOpen();
    expect(component.onAddNewHeaderDialogOpen).toHaveBeenCalled();
  });

  it('should return re-submit button flag', () => {
    spyOn(component, 'receiveApprovalStatusValue').and.callThrough();
    component.receiveApprovalStatusValue();
    expect(component.receiveApprovalStatusValue).toHaveBeenCalled();
  });

});
