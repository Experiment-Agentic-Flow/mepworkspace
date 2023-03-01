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
      handleAddNewHeader: () => {},
      handleJobTransformDialog:() => {},
      isJobTransformDialogVisible$: of({
        name: 'Signify',
        flag: true,
        jobTransformData: [{
            id: 1,
            derivedHeader: "Attribute Name 1 $98.45, $34.65, etc",
            derivedValue: "Attribute Value 1 Sample Values",
            derivedUOM: "Attribute UOM 1 Sample Values"
        }]
        },{
          name: 'ENOT',
          flag: false,
          jobTransformData: [{
            id: 2,
            derivedHeader: "Attribute Name 2 $98.45, $34.65, etc",
            derivedValue: "Attribute Value 2 Sample Values",
            derivedUOM: "Attribute UOM 2 Sample Values"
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
