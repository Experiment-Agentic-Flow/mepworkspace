import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobImportComponent } from './job-import.component';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { custom } from 'devextreme/ui/dialog';
import { NgSelectModule } from '@ng-select/ng-select';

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
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        NgSelectModule
      ],
      declarations: [JobImportComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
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
    component.manufacturerForm.controls['selectProvider'].setValue('Signify');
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
    spyOn(component, 'selectedProviderEvent').and.callThrough();
    component.selectedProviderEvent(event);
    component.manufacturerForm.patchValue({ selectProvider: mfr.name });
    expect(component.selectedProviderEvent).toHaveBeenCalled();
  });

  it('should display upload container when manufacturer is selected', () => {
    let event = 'Signify';
    let mfr = { name: 'Signify', type: 'Abc' };
    spyOn(component, 'selectedProviderEvent').and.callThrough();
    component.selectedProviderEvent(event);
    component.manufacturerForm.patchValue({ selectProvider: mfr.name });
    expect(component.selectedProviderEvent).toHaveBeenCalled();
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
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Yes / No', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.onJobImportDialogClose();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[0].elementAttr).toEqual({ class: 'modal-blue-button' });
        expect(dialogButtons[1].onClick(null)).toBeTruthy();

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.onJobImportDialogClose).toBeTruthy();
      });
    });
  });

  describe('price effective date form control', ()=> {
    const cases = [{value: 'Yes', expected: true}, {value: 'No', expected: false}];
    cases.forEach(data=>{
      it('should add/remove require validator form control from price effective date', () => {
        spyOn(component, 'onValueChanged').and.callThrough();
        component.onValueChanged(data);

        const priceEffectiveControl = component.manufacturerForm.get('priceEffectiveDate');
        expect(priceEffectiveControl.hasValidator(Validators.required)).toEqual(data.expected);
      });
    });
  });

});
