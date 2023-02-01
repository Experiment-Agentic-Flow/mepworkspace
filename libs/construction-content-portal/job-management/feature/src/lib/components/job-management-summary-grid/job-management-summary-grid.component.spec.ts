import { JobManagementFacade } from './../../../../../data-access/src/lib/+state/job-management.facade';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryGridComponent } from './job-management-summary-grid.component';
import { MockService } from 'ng-mocks';

describe('JobManagementSummaryGridComponent', () => {
  let component: JobManagementSummaryGridComponent;
  let fixture: ComponentFixture<JobManagementSummaryGridComponent>;

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [JobManagementSummaryGridComponent],
      providers: [ { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }]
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

  it('open job import dailog', () => {
    spyOn(component, 'onJobImportDialogOpen').and.callThrough();
    component.onJobImportDialogOpen();
    expect(component.onJobImportDialogOpen).toHaveBeenCalled();
  });

  it('close job import dailog', () => {
    spyOn(component, 'onJobImportDialogClose').and.callThrough();
    component.onJobImportDialogClose();
    expect(component.onJobImportDialogClose).toHaveBeenCalled();
  });

  it('close add new mfr dailog', () => {
    spyOn(component, 'onAddNewMfrDialogClose').and.callThrough();
    component.onAddNewMfrDialogClose();
    expect(component.onAddNewMfrDialogClose).toHaveBeenCalled();
  });
});



