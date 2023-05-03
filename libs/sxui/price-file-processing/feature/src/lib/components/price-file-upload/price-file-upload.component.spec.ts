import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick, waitForAsync } from '@angular/core/testing';

import { PriceFileUploadComponent } from './price-file-upload.component';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';

describe('PriceFileUploadComponent', () => {
  let component: PriceFileUploadComponent;
  let fixture: ComponentFixture<PriceFileUploadComponent>;
  const priceFileProcessingFacadeStub = MockService(PriceFileProcessingFacade, {
    openPriceFileUploadPopUp: () => {},
    closePriceFileUploadPopUp: () => {},
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PriceFileUploadComponent ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } }},
        { provide: PriceFileProcessingFacade, useFactory: () => priceFileProcessingFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PriceFileUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Clear Event', () => {
    fixture = TestBed.createComponent(PriceFileUploadComponent);
    component = fixture.componentInstance;
    let event = { target: { value: '' } };
    spyOn(component, 'clearEvent').and.callThrough();
    component.clearEvent(event);
    expect(component.clearEvent).toHaveBeenCalled();
  });

  it('Remove selected files', () => {
    fixture = TestBed.createComponent(PriceFileUploadComponent);
    component = fixture.componentInstance;
    spyOn(component, 'onRemoveFile').and.callThrough();
    component.onRemoveFile();
    expect(component.onRemoveFile).toHaveBeenCalled();
  });

  describe('onUploadDialogClose', () => {
    it(`should call onUploadDialogClose method`, () => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onItemClickSpy = spyOn(component, 'onUploadDialogClose').and.callThrough();
      component.onUploadDialogClose();
      expect(onItemClickSpy).toHaveBeenCalled();
    });

    it('should show toast message when file upload failed', () => {
      const message = 'Upload Canceled';
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.returnValue(message);
      spyOn(component, 'onUploadDialogClose').and.callThrough();
      component.onUploadDialogClose();
      expect(toastService.error).toHaveBeenCalledWith(message, 'priceFileProcessingFileUploadToastError');
    });
  });

  describe('fileDropOrUpload', () => {
    it('Should able to upload the file', fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      let event = { target: { files: [{ name: 'abc.xlsx' }] } };
      spyOn(component, 'fileDropOrUpload').and.callThrough();
      component.fileDropOrUpload(event, false);
      fixture.detectChanges();
      tick(500);
      expect(component.fileDropOrUpload).toHaveBeenCalled();
      discardPeriodicTasks();
    }));

    it('Should push file while upload after progress done', fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      let event = { target: { files: [{ name: 'abc.xlsx' }] } };
      spyOn(component, 'fileDropOrUpload').and.callThrough();
      component.progressValue = 100;
      component.fileDropOrUpload(event, false);
      fixture.detectChanges();
      tick(500);
      expect(component.fileDropOrUpload).toHaveBeenCalled();
      discardPeriodicTasks();
    }));

    it('Should able to drag file', fakeAsync(() => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      let event = [{ name: 'abc.xlsx' }];
      spyOn(component, 'fileDropOrUpload').and.callThrough();
      component.fileDropOrUpload(event, true);
      fixture.detectChanges();
      tick(500);
      expect(component.fileDropOrUpload).toHaveBeenCalled();
      discardPeriodicTasks();
    }));

    it(`should disable file upload container`, () => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.uploadedFile = files;
      spyOn(component, 'disableUploadDiv').and.callThrough();
      const result = component.disableUploadDiv();
      expect(result).toEqual('disable-import');
    });
  });

  describe('getUploadDisableStatus', () => {
    it(`should disable upload button`, () => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      component.uploadedFile = [{ name: 'abc.xlsx' }];
      component.selectedCompanyBranch = "Branch Name";
      component.isMultiplePriceColumnEnabled = true;
      component.selectedPriceColumn ="Test YE";
      spyOn(component, 'getUploadDisableStatus').and.callThrough();
      const result = component.getUploadDisableStatus();
      expect(result).toBeFalse();
    });

    it(`should enable upload button`, () => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      const files = [];
      component.uploadedFile = files;
      component.selectedCompanyBranch = null;
      component.isMultiplePriceColumnEnabled = false;
      component.selectedPriceColumn = null;
      spyOn(component, 'getUploadDisableStatus').and.callThrough();
      const result = component.getUploadDisableStatus();
      expect(result).toBeTrue();
    });

    it(`should enable upload button`, () => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.uploadedFile = files;
      component.selectedCompanyBranch = "Branch Name";
      component.isMultiplePriceColumnEnabled = false;
      component.selectedPriceColumn = "Test YE";
      spyOn(component, 'getUploadDisableStatus').and.callThrough();
      const result = component.getUploadDisableStatus();
      expect(result).toBeFalse();
    });
  });

  describe('onUpload', () => {
    it(`should call onUpload method`, () => {
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onItemClickSpy = spyOn(component, 'onUpload').and.callThrough();
      component.onUpload();
      expect(onItemClickSpy).toHaveBeenCalled();
    });

    it('should show toast message when file upload successfully', () => {
      const message = 'Upload Successful';
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.returnValue(message);
      spyOn(component, 'onUpload').and.callThrough();
      component.onUpload();
      expect(toastService.success).toHaveBeenCalledWith(message, 'priceFileProcessingFileUploadToastSuccess');
    });
  });

  describe('multiplePriceColumnToggled', () => {
    it(`should call price column toggle switch method`, () => {
      const event= {value: true}
      const fixture = TestBed.createComponent(PriceFileUploadComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onImportClickSpy = spyOn(component, 'multiplePriceColumnToggled').and.callThrough();
      component.multiplePriceColumnToggled(event);
      expect(onImportClickSpy).toHaveBeenCalled();
    });
  });
});
