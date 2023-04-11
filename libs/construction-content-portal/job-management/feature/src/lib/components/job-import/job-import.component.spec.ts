import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobImportComponent } from './job-import.component';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { custom } from 'devextreme/ui/dialog';

describe('JobImportComponent', () => {
  let component: JobImportComponent;
  let fixture: ComponentFixture<JobImportComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleAddNewHeaderDialog: () => {}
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
      declarations: [JobImportComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Clear Event', () => {
    let event = { target: { value: '' } };
    component.manufacturerForm.controls['selectMfr'].setValue('Signify');
    spyOn(component, 'clearEvent').and.callThrough();
    component.clearEvent(event);
    expect(component.clearEvent).toHaveBeenCalled();
  });

  it('Clear selected details of mfr', () => {
    spyOn(component, 'onRemoveFile').and.callThrough();
    component.onRemoveFile();
    expect(component.onRemoveFile).toHaveBeenCalled();
  });

  it('should display upload container when manufacturer is selected', () => {
    let event = '';
    let mfr = { name: 'Signify', type: 'Abc' };
    spyOn(component, 'selectedMfr').and.callThrough();
    component.selectedMfr(event);
    component.manufacturerForm.patchValue({ selectMfr: mfr.name });
    expect(component.selectedMfr).toHaveBeenCalled();
  });

  it('should display upload container when manufacturer is selected', () => {
    let event = 'Signify';
    let mfr = { name: 'Signify', type: 'Abc' };
    spyOn(component, 'selectedMfr').and.callThrough();
    component.selectedMfr(event);
    component.manufacturerForm.patchValue({ selectMfr: mfr.name });
    expect(component.selectedMfr).toHaveBeenCalled();
  });

  describe('Should check for acceptable file types', () => {
    it('Should push if file type is acceptable', () => {
      let event = { target: { files: [{ name: 'abc.xml', size: 500001 }] } };
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should push if file type is acceptable', () => {
      let event = { target: { files: [{ name: 'abc.txt', size: 500001 }] } };
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should push if file type is acceptable', () => {
      let event = { target: { files: [{ name: 'abc.xlsx', size: 500001 }] } };
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should push if file type is acceptable', () => {
      let event = { target: { files: [{ name: 'abc.xls', size: 500001 }] } };
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should push if file type is acceptable', () => {
      let event = { target: { files: [{ name: 'abc.tsv', size: 500001 }] } };
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should not push if file type is not acceptable', () => {
      let event = { target: { files: [{ name: 'abc.pdf', size: 500001 }] } };
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(0);
    });
  });

  it('open add new mfr dialog', fakeAsync(() => {
    spyOn(component, 'onAddNewMfrDialogOpen').and.callThrough();
    component.onAddNewMfrDialogOpen();
    tick(500);
    expect(component.onAddNewMfrDialogOpen).toHaveBeenCalled();
    expect(component.closeDropdown).toBe(null);
    discardPeriodicTasks();
  }));

  it('close add new mfr dialog', () => {
    spyOn(component, 'onJobImportDialogClose').and.callThrough();
    component.onJobImportDialogClose();
    expect(component.onJobImportDialogClose).toHaveBeenCalled();
  });

  it('Should patch row and column delimiters if file type is csv when file dropped', () => {
    let event = [{ name: 'abc.csv', size: 500001 }];
    spyOn(component, 'onFileDropped').and.callThrough();
    component.manufacturerForm.controls['rowRange'].setValue(',');
    component.manufacturerForm.controls['columnRange'].setValue('New Line');
    component.onFileDropped(event);
    expect(component.onFileDropped).toHaveBeenCalled();
    expect(component.uploadedFile.length).toEqual(1);
  });

  it('Should patch row and column delimiters if file tyoe is csv when file browsed', () => {
    let event = { target: { files: [{ name: 'abc.csv', size: 500001 }] } };
    spyOn(component, 'fileHandler').and.callThrough();
    component.manufacturerForm.controls['rowRange'].setValue(',');
    component.manufacturerForm.controls['columnRange'].setValue('New Line');
    component.fileHandler(event);
    expect(component.fileHandler).toHaveBeenCalled();
    expect(component.uploadedFile.length).toEqual(1);
  });

  it('Should allow scroll inside ngselect', () => {
    const event = { stopPropagation: () => {}, preventDefault: () => {} } as MouseEvent;
    spyOn(component, 'mousewheel').and.callThrough();
    component.mousewheel(event);
    expect(component.mousewheel).toHaveBeenCalled();
  });

  describe('onJobImportDialogClose Confirmation', () => {
    it('should close popup with confrimation Yes', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      fixture.detectChanges();
      component.onJobImportDialogClose();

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
      expect(component.onJobImportDialogClose).toBeTruthy();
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
      component.onJobImportDialogClose();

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
      expect(component.onJobImportDialogClose).toBeTruthy();
    });
  });
});
