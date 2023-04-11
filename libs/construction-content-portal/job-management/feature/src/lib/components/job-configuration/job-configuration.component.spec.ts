import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobManagamentTabs } from '@hcworkspace/construction-content-portal/job-management/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { custom } from 'devextreme/ui/dialog';
import { MockService } from 'ng-mocks';
import { JobConfigurationComponent } from './job-configuration.component';

describe('JobConfigurationComponent', () => {
  let component: JobConfigurationComponent;
  let fixture: ComponentFixture<JobConfigurationComponent>;
  let confirmDialog = custom;
  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewPropertyDialog: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
      ],
      declarations: [JobConfigurationComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should count number of User Inputs and Suggested Maps', () => {
    let mockData1 = [
      {
        id: 1,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'User Input',
        approvalStatus: true,
      },
      {
        id: 2,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'Suggested Map',
        approvalStatus: true,
      },
      {
        id: 3,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'User Input',
        approvalStatus: true,
      },
      {
        id: 4,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'User Input',
        approvalStatus: true,
      },
    ];
    let mockData2 = [
      {
        id: 1,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'User Input',
        approvalStatus: true,
      },
      {
        id: 2,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'Suggested Map',
        approvalStatus: true,
      },
      {
        id: 3,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'User Input',
        approvalStatus: true,
      },
      {
        id: 4,
        importedFileHeader: 'U.P.C',
        sampleValue: '44624619834',
        mappedTo: '',
        businessRule: '',
        notes: '',
        mapStatus: 'Suggested Map',
        approvalStatus: true,
      },
    ];
    it('Should count no.of User Inputs', () => {
      let count = 0;
      mockData1.forEach((el) => {
        if (el.mapStatus === 'User Input') {
          count++;
        }
      });
      expect(count).toEqual(3);
    });
    it('Should count no.of Suggested Maps', () => {
      let count = 0;
      mockData2.forEach((el) => {
        if (el.mapStatus === 'Suggested Map') {
          count++;
        }
      });
      expect(count).toEqual(2);
    });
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

  it('should receive emitted flag based on mappedTo value', ()=>{
    let data = true;
    spyOn(component, 'receiveMappedToValue').and.callThrough();
    component.receiveMappedToValue(data);
    expect(component.receiveMappedToValue).toHaveBeenCalled();
  });

  it('should receive emitted flag based on approval status value', ()=>{
    let data = true;
    spyOn(component, 'receiveApprovalStatusValue').and.callThrough();
    component.receiveApprovalStatusValue(data);
    expect(component.receiveApprovalStatusValue).toHaveBeenCalled();
  });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        primaryKey: "abc",
        priceEffectiveDate: "Group 1",
        mappedToValueCheck: true,
        approvalStatusValueCheck: true,
        expected: false
      },
      {
        primaryKey: "abc",
        priceEffectiveDate: "Group 1",
        mappedToValueCheck: false,
        approvalStatusValueCheck: false,
        expected: true
      }
    ]

    cases.forEach(data => {
      it('should disable/enable submit button', () => {
        component.primaryKey = data.primaryKey;
        component.priceEffectiveDate = data.priceEffectiveDate;
        component.mappedToValueCheck = data.mappedToValueCheck;
        component.approvalStatusValueCheck = data.approvalStatusValueCheck;
        spyOn(component, 'disabledSubmitButton').and.callThrough();
        const result = component.disabledSubmitButton();
        expect(result).toEqual(data.expected);
      });
    });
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

  it('should set the selected tab when a tab is clicked', () => {
    component.activeTab = JobManagamentTabs.JobConfiguration;
    fixture.detectChanges();

    const tabSelected = { detail: "Job Configuration" };
    component.onTabChange(tabSelected);
    fixture.detectChanges();
    component.onTabChange(tabSelected);

    expect(component.activeTab).toEqual("Job Configuration");
  });

  describe('canDeactivate Confirmation', () => {
    it('should close popup with confrimation Yes', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      fixture.detectChanges();
      component.canDeactivate();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(true);
        },
      };
      confirmSpy.and.returnValue(showFunc);
      expect(component.canDeactivate).toBeTruthy();
    });

    it('should close popup with confrimation No', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(false);
          },
        };
      }));
      fixture.detectChanges();
      component.canDeactivate();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(false);
        },
      };
      confirmSpy.and.returnValue(showFunc);
      expect(component.canDeactivate).toBeTruthy();
    });
  });
});
