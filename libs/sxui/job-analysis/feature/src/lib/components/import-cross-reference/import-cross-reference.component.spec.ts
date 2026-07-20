import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { ImportCrossReferenceComponent } from './import-cross-reference.component';

describe('ImportCrossReferenceComponent', () => {
  let component: ImportCrossReferenceComponent;
  let fixture: ComponentFixture<ImportCrossReferenceComponent>;

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(waitForAsync(() => {
    const jobAnalysisFacadeStub = MockService(JobAnalysisFacade, {
      openImportCrossReferenceFilePopUp: () => {},
      closeImportCrossReferenceFilePopUp: () => {},
    });

    TestBed.configureTestingModule({
      declarations: [ImportCrossReferenceComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: JobAnalysisFacade, useFactory: () => jobAnalysisFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportCrossReferenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Clear Event', () => {
    fixture = TestBed.createComponent(ImportCrossReferenceComponent);
    component = fixture.componentInstance;
    let event = { target: { value: '' } };
    spyOn(component, 'clearEvent').and.callThrough();
    component.clearEvent(event);
    expect(component.clearEvent).toHaveBeenCalled();
  });

  it('Remove selected files', () => {
    fixture = TestBed.createComponent(ImportCrossReferenceComponent);
    component = fixture.componentInstance;
    spyOn(component, 'onRemoveFile').and.callThrough();
    component.onRemoveFile();
    expect(component.onRemoveFile).toHaveBeenCalled();
  });

  describe('onUploadPopUpClose', () => {
    it(`should call import button click method`, () => {
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onImportClickSpy = spyOn(component, 'onUploadPopUpClose').and.callThrough();
      component.onUploadPopUpClose();
      expect(onImportClickSpy).toHaveBeenCalled();
    });
  });

  describe('fileDropOrUpload', () => {
    it('Should able to upload the file', fakeAsync(() => {
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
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
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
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
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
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
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.importedFile = files;
      spyOn(component, 'disableUploadDiv').and.callThrough();
      const result = component.disableUploadDiv();
      expect(result).toEqual('disable-import');
    });
  });

  describe('disabledUploadButton', () => {
    it(`should disable upload button`, () => {
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
      const component = fixture.componentInstance;
      component.importedFile = [];
      spyOn(component, 'disabledUploadButton').and.callThrough();
      const result = component.disabledUploadButton();
      expect(result).toBeTrue();
    });

    it(`should enable upload button`, () => {
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
      const component = fixture.componentInstance;
      const files = [{ name: 'abc.xlsx' }];
      component.importedFile = files;
      spyOn(component, 'disabledUploadButton').and.callThrough();
      const result = component.disabledUploadButton();
      expect(result).toBeFalse();
    });
  });

  describe('onImport', () => {
    it(`should call import method`, () => {
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onImportSpy = spyOn(component, 'onImport').and.callThrough();
      component.onImport();
      expect(onImportSpy).toHaveBeenCalled();
    });
  });

  describe('closePopUp', () => {
    it(`should call close popup method`, () => {
      const fixture = TestBed.createComponent(ImportCrossReferenceComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const closePopUpSpy = spyOn(component, 'closePopUp').and.callThrough();
      component.closePopUp();
      expect(closePopUpSpy).toHaveBeenCalled();
    });
  });
});
