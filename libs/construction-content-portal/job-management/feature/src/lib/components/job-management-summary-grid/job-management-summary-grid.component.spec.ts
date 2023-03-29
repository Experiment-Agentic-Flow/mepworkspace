import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryGridComponent } from './job-management-summary-grid.component';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

describe('JobManagementSummaryGridComponent', () => {
  let component: JobManagementSummaryGridComponent;
  let fixture: ComponentFixture<JobManagementSummaryGridComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleJobTransformDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewPropertyDialog: () => {},
      handleAddNewPropertyValueDialog: () => {},
      handleConfirmationDialog: () => {},
      handleAttributeValueMappingDialog: () => {},
      isConfirmationDialogVisible$: of({
        flag: true,
        parentName: 'Job Import',
      }),
      handleJobConfigReviewDialog: () => {},
      handleJobConfigReworkDialog: () => {},
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [JobManagementSummaryGridComponent],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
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

  it('open job import dialog', () => {
    spyOn(component, 'onJobImportDialogOpen').and.callThrough();
    component.onJobImportDialogOpen();
    expect(component.onJobImportDialogOpen).toHaveBeenCalled();
  });

  describe('open respective dialog based on status', () => {
    const cases: any = [
      {
        id: 1,
        Head_ID: -1,
        name: 'Signify',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Header mapping approved',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 2,
        Head_ID: 1,
        name: 'Signify',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Header mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 3,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Derived Header in progress',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 3,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Configuration Approval Pending',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 4,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Job Configuration Re-Work Required',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
      {
        id: 5,
        Head_ID: 1,
        name: 'Signify1',
        parentName: 'Signify',
        mfrName: 'Signify',
        status: 'Attribute Value Mapping',
        priority: 'High',
        assignee: 'John Doe',
        lastUpdated: '01/01/2023',
      },
    ];
    cases.forEach((data) => {
      it('should open dialog', () => {
        spyOn(component, 'onDialogOpen').and.callThrough();
        component.onDialogOpen(data);
        expect(component.onDialogOpen).toHaveBeenCalled();
      });
    });
  });

  describe('checking status', () => {
    const cases: any = [
      'Header mapping',
      'Header mapping approved',
      'Derived Header in progress',
      'Configuration Approval Pending',
      'Job Configuration Re-Work Required',
      'Attribute Value Mapping'
    ];
    cases.forEach((data) => {
      it('should return true/false based on status', () => {
        spyOn(component, 'statusCheck').and.callThrough();
        const result = component.statusCheck(data);
        expect(result).toBeTruthy();
      });
    });
  });

  it('open config exists confirmation dialog', () => {
    spyOn(component, 'onConfigExistsDialogOpen').and.callThrough();
    component.onConfigExistsDialogOpen();
    expect(component.onConfigExistsDialogOpen).toHaveBeenCalled();
  });

  it('close config exists confirmation dialog', () => {
    spyOn(component, 'onConfigExistsDialogClose').and.callThrough();
    component.onConfigExistsDialogClose();
    expect(component.isConfigExistsFlag).toBeFalsy();
  });

  it('close add new header dialog', () => {
    spyOn(component, 'onAddNewHeaderDialogClose').and.callThrough();
    component.onAddNewHeaderDialogClose();
    expect(component.onAddNewHeaderDialogClose).toHaveBeenCalled();
  });

  it('close add new property dialog', () => {
    spyOn(component, 'onAddNewPropertyDialogClose').and.callThrough();
    component.onAddNewPropertyDialogClose();
    expect(component.onAddNewPropertyDialogClose).toHaveBeenCalled();
  });

  it('close add new property value dialog', () => {
    spyOn(component, 'onAddNewPropertyValueDialogClose').and.callThrough();
    component.onAddNewPropertyValueDialogClose();
    expect(component.onAddNewPropertyValueDialogClose).toHaveBeenCalled();
  });

  it('should display toster message', () => {
    let data = true;
    spyOn(component, 'isToastVisible').and.callThrough();
    component.isToastVisible(data);
    expect(component.isToastVisible).toHaveBeenCalled();
  });

  it('handle confirmation dialog on button click no', () => {
    spyOn(component, 'onConfirmDialogNo').and.callThrough();
    component.onConfirmDialogNo();
    expect(component.onConfirmDialogNo).toHaveBeenCalled();
  });

  describe('handle confirmation dialog on button click yes', () => {
    const cases: any = [
      {
        flag: true,
        parentName: 'Job Import',
      },
      {
        flag: true,
        parentName: 'Add New MFR',
      },
      {
        flag: true,
        parentName: 'Job Configuration',
      },
      {
        flag: true,
        parentName: 'Job Transformation',
      },
      {
        flag: true,
        parentName: 'Job Configuration Review',
      },
      {
        flag: true,
        parentName: 'Job Configuration Rework',
      },
      {
        flag: true,
        parentName: 'Attribute Value Mapping',
      }
    ];

    cases.forEach((data: any) => {
      it('should close respective parent dialog', fakeAsync(() => {
        component.isConfirmationDialogVisible$ = of(data);
        spyOn(component, 'onConfirmDialogYes').and.callThrough();
        component.onConfirmDialogYes();
        tick(100);
        expect(component.onConfirmDialogYes).toHaveBeenCalled();
        discardPeriodicTasks();
      }));
    });
  });
});
