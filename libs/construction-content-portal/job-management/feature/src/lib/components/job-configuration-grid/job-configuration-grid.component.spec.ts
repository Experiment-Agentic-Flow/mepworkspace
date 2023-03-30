import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { JobConfigurationGridComponent } from './job-configuration-grid.component';
import { of } from 'rxjs';

describe('JobConfigurationGridComponent', () => {
  let component: JobConfigurationGridComponent;
  let fixture: ComponentFixture<JobConfigurationGridComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      isJobConfigDialogVisible$: of({
        name: "Signify",
        flag: true,
        jobConfigData: [{
          id: 1,
          importedFileHeader: 'UPC',
          sampleValue: '1223',
          mappedTo: '',
          businessRule: 'Rule 1',
          notes: null,
          mapStatus: 'User Created',
          approvalStatus: "Not Approved",
        }]
      }),
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
      ],
      declarations: [JobConfigurationGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return flag based on mappedTo value', ()=>{
    const spy = spyOn(component.emitMappedToValue, 'emit');
    spyOn(component, 'receiveMappedToValue').and.callThrough();
    component.receiveMappedToValue();
    expect(component.receiveMappedToValue).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

  it('should return flag based on approval status value', ()=>{
    const spy = spyOn(component.emitApprovalStatusValue, 'emit');
    spyOn(component, 'receiveApprovalStatusValue').and.callThrough();
    component.receiveApprovalStatusValue();
    expect(component.receiveApprovalStatusValue).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

});
