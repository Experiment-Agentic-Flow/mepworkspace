import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ImportItemsComponent } from './import-items.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MockModule, MockService } from 'ng-mocks';
import {
  DxFileUploaderComponent,
  DxFileUploaderModule,
  DxProgressBarComponent,
  DxProgressBarModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { ImportItemsFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { EMPTY, of } from 'rxjs';

describe('ImportItemsComponent', () => {
  let component: ImportItemsComponent;
  let fixture: ComponentFixture<ImportItemsComponent>;

  beforeEach(waitForAsync(() => {
    const importItemsFacadeStub = MockService(ImportItemsFacade, {
      selectedFile$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxFileUploaderModule),
        MockModule(DxProgressBarModule),
        MockModule(DxTooltipModule),
      ],
      declarations: [ImportItemsComponent],
      providers: [{ provide: ImportItemsFacade, useFactory: () => importItemsFacadeStub }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ImportItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should show file uploader to choose or drop json file', () => {
    initComponent();

    const descriptionArea = fixture.nativeElement.querySelector('.description-area');
    const uploadArea = fixture.nativeElement.querySelector('.upload-area');
    expect(descriptionArea).toBeTruthy();
    expect(uploadArea).toBeTruthy();
  });

  describe('File Uploader Configuration', () => {
    beforeEach(() => {
      initComponent();
    });

    it('should set dialog trigger to drop zone container area', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);
      const dialogTrigger = fileUploader.dialogTrigger as HTMLDivElement;

      expect(dialogTrigger.id).toBe('dropZoneContainer');
    });

    it('should set dialog trigger to drop zone container area', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);
      const dropZone = fileUploader.dropZone as HTMLDivElement;

      expect(dropZone.id).toBe('dropZoneContainer');
    });

    it('should support single file upload only', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      expect(fileUploader.multiple).toBeFalsy();
    });

    it('should support json file format only', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      expect(fileUploader.accept).toEqual('.json');
    });

    it('should not show default file uploader', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      expect(fileUploader.visible).toBeFalsy();
    });

    it('should emit file selected event when choose file from file uploader', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'fileSelected');
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      const file = new File([''], 'test.json', {
        type: 'application/json',
      });
      fileUploader.onValueChanged.emit({ value: [file] } as any);

      expect(importItemsFacade.fileSelected).toHaveBeenCalledWith(expect.any(String), file);
    });

    it('should not emit file selected event when file uploader value changed without choosing file', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'fileSelected');
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      fileUploader.onValueChanged.emit({ value: [] } as any);

      expect(importItemsFacade.fileSelected).not.toHaveBeenCalled();
    });

    it('should not emit file selected event when file uploader value has not a valid format', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'fileSelected');
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      const file = new File([''], 'test.txt');
      fileUploader.onValueChanged.emit({ value: [file] } as any);

      expect(importItemsFacade.fileSelected).not.toHaveBeenCalled();
    });
  });

  describe('Upload Area', () => {
    it('should show drop zone when no file was uploaded', () => {
      initComponent();

      const dropZone = fixture.nativeElement.querySelector('.dropZone-upload-area');
      expect(dropZone).toBeTruthy();
    });

    it('should show drop zone error when invalid file format was uploaded', () => {
      initComponent();

      component.invalidFileFormat = true;
      fixture.detectChanges();

      const dropZoneError = fixture.nativeElement.querySelector('.dropZone-upload-area-error');
      expect(dropZoneError).toBeTruthy();
    });
  });

  describe('Uploading File Area', () => {
    it('should show progress bar when file is uploading', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile$ = of({ id: '1', file: new File([''], 'test.json'), progressValue: 0 });

      initComponent();

      const uploadingFileArea = fixture.debugElement.query(By.css('.uploading-file-area'))
        .nativeElement as HTMLDivElement;
      expect(uploadingFileArea).toBeTruthy();
    });

    it('should show selected file name', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile$ = of({ id: '1', file: new File([''], 'test.json'), progressValue: 0 });

      initComponent();

      const selectedFileName = fixture.debugElement.query(By.css('.uploading-file-area .selected-file-area .name'))
        .nativeElement as HTMLDivElement;
      expect(selectedFileName.innerHTML).toEqual('test.json');
    });

    it('should emit event when cancel the selected file upload', () => {
      const selectedFile = { id: '1', file: new File([''], 'test.json'), progressValue: 0 };
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile$ = of(selectedFile);
      jest.spyOn(importItemsFacade, 'fileUploadCancelled');
      initComponent();

      const cancelFileUpload = fixture.debugElement.query(
        By.css('.uploading-file-area .selected-file-area .cancel-upload-file')
      ).nativeElement as HTMLButtonElement;
      cancelFileUpload.click();

      expect(importItemsFacade.fileUploadCancelled).toHaveBeenCalledWith(selectedFile);
    });

    describe('Progress Bar Configuration', () => {
      let progressBarComponent: DxProgressBarComponent;
      beforeEach(() => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile$ = of({ id: '1', file: new File([''], 'test.json'), progressValue: 50 });

        initComponent();

        progressBarComponent = fixture.debugElement
          .query(By.directive(DxProgressBarComponent))
          .injector.get(DxProgressBarComponent);
      });

      it('should set min value to 0', () => {
        expect(progressBarComponent.min).toEqual(0);
      });

      it('should set max value to 100', () => {
        expect(progressBarComponent.max).toEqual(100);
      });

      it('should set progress value to 50', () => {
        expect(progressBarComponent.value).toEqual(50);
      });

      it('should set width to 100%', () => {
        expect(progressBarComponent.width).toEqual('100%');
      });

      it('should set show status to false', () => {
        expect(progressBarComponent.showStatus).toBeFalsy();
      });
    });
  });

  describe('Cancel Import', () => {
    it('should emit event when cancel import', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      const selectedFile = { id: '1', file: new File([''], 'test.json'), progressValue: 0 };
      importItemsFacade.selectedFile$ = of(selectedFile);
      jest.spyOn(importItemsFacade, 'fileUploadCancelled');
      initComponent();
      jest.spyOn(component.popupClosed, 'emit');

      const cancelImportButton = fixture.debugElement.query(By.css('.buttons-area #cancel'))
        .nativeElement as HTMLButtonElement;
      cancelImportButton.click();

      expect(importItemsFacade.fileUploadCancelled).toHaveBeenCalledWith(selectedFile);
      expect(component.popupClosed.emit).toHaveBeenCalled();

      expect(component.invalidFileFormat).toBeFalsy();
    });

    it('should not emit event when cancel import without selected file', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile$ = EMPTY;
      jest.spyOn(importItemsFacade, 'fileUploadCancelled');
      initComponent();
      jest.spyOn(component.popupClosed, 'emit');

      const cancelImportButton = fixture.debugElement.query(By.css('.buttons-area #cancel'))
        .nativeElement as HTMLButtonElement;
      cancelImportButton.click();

      expect(importItemsFacade.fileUploadCancelled).not.toHaveBeenCalled();
      expect(component.popupClosed.emit).toHaveBeenCalled();
    });
  });
});
