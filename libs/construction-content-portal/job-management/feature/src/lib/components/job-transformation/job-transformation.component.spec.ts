import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { JobTransformationComponent } from './job-transformation.component';

describe('JobTransformationComponent', () => {
  let component: JobTransformationComponent;
  let fixture: ComponentFixture<JobTransformationComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleJobTransformDialog:() => {},
      handleConfirmationDialog: () => {},
      isJobTransformDialogVisible$: of({
        name: 'Signify',
        flag: true,
        jobTransformData: [{
            id: 1,
            derivedHeaderName: "Attribute Name 1",
            derivedHeaderValue: "ANSI Code,Amperage Rating",
            derivedValueName: "Attribute Value 1",
            derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
            derivedUomName: "Attribute UOM 1",
            derivedUomValue:"AMP,A ,W"
        }]
        },{
          name: 'ENOT',
          flag: false,
          jobTransformData: [{
            id: 2,
            derivedHeaderName: "Attribute Name 2",
            derivedHeaderValue: "ANSI Code,Amperage Rating",
            derivedValueName: "Attribute Value 2",
            derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
            derivedUomName: "Attribute UOM 2",
            derivedUomValue:"AMP,A ,W"
          }]
        }

      ),
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [JobTransformationComponent],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(JobTransformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should close job transform dialog', () => {
    spyOn(component, 'onJobTransformDialogClose').and.callThrough();
    component.onJobTransformDialogClose();
    expect(component.onJobTransformDialogClose).toHaveBeenCalled();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });
});
