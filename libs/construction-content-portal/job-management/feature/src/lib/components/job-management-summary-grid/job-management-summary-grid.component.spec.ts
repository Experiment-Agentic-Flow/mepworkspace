import { JobManagementFacade } from './../../../../../data-access/src/lib/+state/job-management.facade';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementSummaryGridComponent } from './job-management-summary-grid.component';
import { MockService } from 'ng-mocks';
import { DxPopupModule, DxScrollViewModule } from 'devextreme-angular';

describe('JobManagementSummaryGridComponent', () => {
  let component: JobManagementSummaryGridComponent;
  let fixture: ComponentFixture<JobManagementSummaryGridComponent>;

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewHeader: () => {},
      handleAddNewPropertyDialog: () => {}
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule, DxPopupModule, DxScrollViewModule],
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

  it('open job import dialog', () => {
    spyOn(component, 'onJobImportDialogOpen').and.callThrough();
    component.onJobImportDialogOpen();
    expect(component.onJobImportDialogOpen).toHaveBeenCalled();
  });

  it('close job import dialog', () => {
    spyOn(component, 'onJobImportDialogClose').and.callThrough();
    component.onJobImportDialogClose();
    expect(component.onJobImportDialogClose).toHaveBeenCalled();
  });

  it('close add new mfr dialog', () => {
    spyOn(component, 'onAddNewMfrDialogClose').and.callThrough();
    component.onAddNewMfrDialogClose();
    expect(component.onAddNewMfrDialogClose).toHaveBeenCalled();
  });

  it('open job config dialog', () => {
    const mfrName = "Signify";
    spyOn(component, 'onJobConfigDialogOpen').and.callThrough();
    component.onJobConfigDialogOpen(mfrName);
    expect(component.onJobConfigDialogOpen).toHaveBeenCalled();
  });

  it('close job config dialog', () => {
    spyOn(component, 'onJobConfigDialogClose').and.callThrough();
    component.onJobConfigDialogClose();
    expect(component.onJobConfigDialogClose).toHaveBeenCalled();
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

  it('should display toster message', () => {
    let data = true;
    spyOn(component, 'isToastVisible').and.callThrough();
    component.isToastVisible(data);
    expect(component.isToastVisible).toHaveBeenCalled();
  });
});



