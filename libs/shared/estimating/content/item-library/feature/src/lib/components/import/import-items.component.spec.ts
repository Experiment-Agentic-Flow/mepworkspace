import {
  CUSTOM_ELEMENTS_SCHEMA,
  signal,
  SimpleChange,
  provideZoneChangeDetection,
  WritableSignal,
} from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ImportItemsFacade, ImportItemsStatus } from '@hcworkspace/shared/estimating/content/item-library/data-access';
import {
  IMPORT_ITEMS_CSV_GUIDE_LINK,
  IMPORT_ITEMS_EXPORT_TOOL_LINK,
} from '@hcworkspace/shared/estimating/content/item-library/tokens';
import { WithoutFileExtensionPipe } from '@hcworkspace/shared/utilities/file';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { SvgIconComponent } from 'angular-svg-icon';
import {
  DxFileUploaderComponent,
  DxProgressBarComponent,
  DxTemplateDirective,
  DxTooltipComponent,
} from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ImportItemsComponent } from './import-items.component';
import { ImportOption } from '@hcworkspace/shared/content/list-management/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ImportItemsComponent', () => {
  let component: ImportItemsComponent;
  let fixture: ComponentFixture<ImportItemsComponent>;
  let isNALicenseSignal: WritableSignal<boolean>;
  let isUkLicenseSignal: WritableSignal<boolean>;

  beforeEach(waitForAsync(() => {
    jest.resetAllMocks();

    const importItemsFacadeStub = MockService(ImportItemsFacade, {
      selectedFile: signal(undefined),
      importStatus: signal(undefined),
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
        WithoutFileExtensionPipe,
      ],
      declarations: [
        ImportItemsComponent,
        MockComponent(DxFileUploaderComponent),
        MockComponent(DxTooltipComponent),
        MockComponent(DxProgressBarComponent),
        MockComponent(SvgIconComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [
        { provide: ImportItemsFacade, useFactory: () => importItemsFacadeStub },
        {
          provide: IMPORT_ITEMS_EXPORT_TOOL_LINK,
          useValue: 'importItemsExportToolLink',
        },
        {
          provide: IMPORT_ITEMS_CSV_GUIDE_LINK,
          useValue: 'importItemsCsvGuideLink',
        },
        {
          provide: FeatureFlagsApi,
          useFactory: () => {
            isNALicenseSignal = signal(false);
            isUkLicenseSignal = signal(false);
            return {
              isNALicense: isNALicenseSignal,
              isUkLicense: isUkLicenseSignal,
              getFlagStatus: () => signal(false),
            };
          },
        },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ImportItemsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('importOptionSelected', ImportOption.accubidClassicImport);
    fixture.detectChanges();
  }

  const queryProgressBar = () =>
    fixture.debugElement.query(By.directive(DxProgressBarComponent)).injector.get(DxProgressBarComponent);

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('ngOnChanges- on isPopupVisible changed', () => {
    component.invalidFileFormat = true;
    component.ngOnChanges({ isPopupVisible: new SimpleChange(true, false, false) });
    expect(component.invalidFileFormat).toBeFalsy();
  });

  it('should show file uploader to choose or drop import file', () => {
    initComponent();

    const descriptionArea = fixture.nativeElement.querySelector('.description-area');
    const uploadArea = fixture.nativeElement.querySelector('.upload-area');
    expect(descriptionArea).toBeTruthy();
    expect(descriptionArea.innerHTML).toEqual(
      `itemLibrary.importItems.${component.importOptionSelected()}.description`
    );
    expect(uploadArea).toBeTruthy();
  });

  [ImportOption.accubidClassicImport, ImportOption.csvImport].forEach((importOption) => {
    it(`should show appropriate description for import type: ${importOption}`, () => {
      fixture = TestBed.createComponent(ImportItemsComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('importOptionSelected', importOption);
      fixture.detectChanges();

      const descriptionArea = fixture.nativeElement.querySelector('.description-area');
      expect(descriptionArea).toBeTruthy();
      expect(descriptionArea.innerHTML).toEqual(`itemLibrary.importItems.${importOption}.description`);
    });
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

    it('should support zip file format only for accubid classic import', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      expect(fileUploader.accept).toEqual('.zip');
    });

    it('should support csv file format only for csv import', () => {
      fixture.componentRef.setInput('importOptionSelected', ImportOption.csvImport);
      fixture.detectChanges();
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      expect(fileUploader.accept).toEqual('.csv');
    });

    it('should not show default file uploader', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      expect(fileUploader.visible).toBeFalsy();
    });

    ['application/x-zip-compressed', 'application/zip'].forEach((testFileType) => {
      it(`should emit start file import event when choose file of type ${testFileType} from file uploader`, () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        jest.spyOn(importItemsFacade, 'startImport');
        const fileUploader = fixture.debugElement
          .query(By.directive(DxFileUploaderComponent))
          .injector.get(DxFileUploaderComponent);

        const file = new File([''], 'test.zip', {
          type: testFileType,
        });
        fileUploader.onValueChanged.emit({ value: [file] } as any);

        expect(importItemsFacade.startImport).toHaveBeenCalledWith(file);
      });
    });

    it('should not emit start import event when file uploader value changed without choosing file', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'startImport');
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      fileUploader.onValueChanged.emit({ value: [] } as any);

      expect(importItemsFacade.startImport).not.toHaveBeenCalled();
    });

    it('should not emit start import event when file uploader value has not a valid format', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'startImport');
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      const file = new File([''], 'test.txt');
      fileUploader.onValueChanged.emit({ value: [file] } as any);

      expect(importItemsFacade.startImport).not.toHaveBeenCalled();
    });

    it('should not peform an upload using the uploader native functionality', () => {
      const fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);

      // Setting use buttons prevents the control from immediately starting an upload request
      // In our case we only use the control for file handling / visual purposes and will handle the actual upload
      expect(fileUploader.uploadMode).toEqual('useButtons');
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

    it('should NOT show drop zone error when an invalid file format was uploaded and the import is cancelled', () => {
      initComponent();

      const cancelImportButton = fixture.debugElement.query(By.css('.buttons-area #cancel'))
        .nativeElement as HTMLButtonElement;
      cancelImportButton.click();

      const dropZoneError = fixture.nativeElement.querySelector('.dropZone-upload-area-error');
      expect(dropZoneError).toBeFalsy();
    });
  });

  describe('Uploading File', () => {
    [undefined, ImportItemsStatus.awaitingFileUpload, ImportItemsStatus.fileUploadCompleted].forEach((importStatus) => {
      it(`should show message for uploading the file step for import status: ${importStatus}`, () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          id: '1',
          file: new File([''], 'test.zip'),
          progressValue: 0,
          estimatedTimeRemaining: undefined,
          uploadStartTime: new Date().getTime(),
          importStatus: importStatus,
          hasError: false,
        });

        initComponent();

        const message = fixture.debugElement.query(By.css('.uploading-file-area .message'))
          .nativeElement as HTMLDivElement;
        expect(message.innerHTML).toEqual(' itemLibrary.importItems.uploadingFile.messageUploading ');
      });
    });

    [
      ImportItemsStatus.fileExtractionInProgress,
      ImportItemsStatus.fileExtractionFailed,
      ImportItemsStatus.dataAlreadyExtracted,
      ImportItemsStatus.collectionExtractionInProgress,
      ImportItemsStatus.fileExtractionCompleted,
    ].forEach((importStatus) => {
      it(`should show message for processing the file step for import status: ${importStatus}`, () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          id: '1',
          file: new File([''], 'test.zip'),
          progressValue: 0,
          estimatedTimeRemaining: undefined,
          uploadStartTime: new Date().getTime(),
          importStatus: importStatus,
          hasError: false,
        });
        importItemsFacade.importStatus = signal(importStatus);

        initComponent();

        const message = fixture.debugElement.query(By.css('.uploading-file-area .message'))
          .nativeElement as HTMLDivElement;
        expect(message.innerHTML).toEqual(' itemLibrary.importItems.uploadingFile.messageProcessing ');
      });
    });

    [
      ImportItemsStatus.dataStagingInProgress,
      ImportItemsStatus.dataStaged,
      ImportItemsStatus.dataStagingFailed,
    ].forEach((importStatus) => {
      it(`should show message for preparing import step for import status: ${importStatus}`, () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          id: '1',
          file: new File([''], 'test.zip'),
          progressValue: 0,
          estimatedTimeRemaining: undefined,
          uploadStartTime: new Date().getTime(),
          importStatus: importStatus,
          hasError: false,
        });
        importItemsFacade.importStatus = signal(importStatus);

        initComponent();

        const message = fixture.debugElement.query(By.css('.uploading-file-area .message'))
          .nativeElement as HTMLDivElement;
        expect(message.innerHTML).toEqual(' itemLibrary.importItems.uploadingFile.messagePreparingImport ');
      });
    });

    it('should show progress bar when file is uploading', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });

      initComponent();

      const uploadingFileArea = fixture.debugElement.query(By.css('.uploading-file-area'))
        .nativeElement as HTMLDivElement;
      expect(uploadingFileArea).toBeTruthy();
    });

    it('should show selected file name', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });

      initComponent();

      const selectedFileName = fixture.debugElement.query(By.css('.uploading-file-area .selected-file-area .name'))
        .nativeElement as HTMLDivElement;
      expect(selectedFileName.innerHTML).toContain('test');
    });

    it('should emit and event to signify the upload should be cancelled when the delete button is clicked during uploading', () => {
      const selectedFile = {
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: ImportItemsStatus.awaitingFileUpload,
        hasError: false,
      };
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal(selectedFile);
      jest.spyOn(importItemsFacade, 'fileUploadCancelled');
      initComponent();

      const deleteButton = fixture.debugElement.query(By.css(`[data-test-button='deleteImport']`))
        .nativeElement as HTMLButtonElement;
      deleteButton.click();

      expect(importItemsFacade.fileUploadCancelled).toHaveBeenCalled();
    });

    describe('Progress Bar Configuration', () => {
      let progressBarComponent: DxProgressBarComponent;
      beforeEach(() => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          id: '1',
          file: new File([''], 'test.zip'),
          progressValue: 50,
          estimatedTimeRemaining: undefined,
          uploadStartTime: new Date().getTime(),
          importStatus: undefined,
          hasError: false,
        });

        initComponent();

        progressBarComponent = queryProgressBar();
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

  describe('Progress Time Remaining', () => {
    it('should show estimated progress percent value when file is uploading', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 50,
        estimatedTimeRemaining: 1,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });

      initComponent();

      expect(translocoService.translate).toHaveBeenNthCalledWith(
        2,
        'itemLibrary.importItems.percentComplete',
        {
          percent: 50,
        },
        'en'
      );
    });

    it('should show estimated progress time remaining in minutes when file is processing', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.importStatus = signal(ImportItemsStatus.awaitingFileUpload);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 50,
        estimatedTimeRemaining: 200,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });

      initComponent();

      expect(translocoService.translate).toHaveBeenNthCalledWith(
        3,
        'itemLibrary.importItems.estimatedTimeRemainingMinutes',
        {
          estimatedTime: 4,
        },
        'en'
      );
    });

    it('should show estimated progress time remaining in seconds when file is processing', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.importStatus = signal(ImportItemsStatus.awaitingFileUpload);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 50,
        estimatedTimeRemaining: 50,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });

      initComponent();

      expect(translocoService.translate).toHaveBeenNthCalledWith(
        3,
        'itemLibrary.importItems.estimatedTimeRemainingSeconds',
        {
          estimatedTime: 50,
        },
        'en'
      );
    });

    it('should show less than a second remaining when file is processing', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.importStatus = signal(ImportItemsStatus.fileExtractionInProgress);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 50,
        estimatedTimeRemaining: 0,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });

      initComponent();

      expect(translocoService.translate).toHaveBeenNthCalledWith(3, 'itemLibrary.importItems.lessThanASecond');
    });

    it('should NOT show estimated time remaining when the time remaining is undefined', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal({
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 50,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      });
      importItemsFacade.importStatus = signal(ImportItemsStatus.awaitingFileUpload);

      initComponent();

      const timeRemainingElement = fixture.debugElement.query(By.css('.estimated-time'));

      expect(timeRemainingElement).toBeNull();
    });

    [
      {
        importStatus: ImportItemsStatus.awaitingFileUpload,
        isEstimatedTimeRemainingVisible: true,
      },
      {
        importStatus: ImportItemsStatus.fileUploadCompleted,
        isEstimatedTimeRemainingVisible: true,
      },
      {
        importStatus: ImportItemsStatus.fileExtractionInProgress,
        isEstimatedTimeRemainingVisible: true,
      },
      {
        importStatus: ImportItemsStatus.collectionExtractionInProgress,
        isEstimatedTimeRemainingVisible: true,
      },
      {
        importStatus: ImportItemsStatus.fileExtractionCompleted,
        isEstimatedTimeRemainingVisible: true,
      },
      {
        importStatus: ImportItemsStatus.fileExtractionFailed,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.dataStagingInProgress,
        isEstimatedTimeRemainingVisible: true,
      },
      {
        importStatus: ImportItemsStatus.dataStagingFailed,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.dataStaged,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.confirmingImport,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.confirmingImportFailed,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.importSuccess,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.dataAlreadyExtracted,
        isEstimatedTimeRemainingVisible: false,
      },
      {
        importStatus: ImportItemsStatus.importCancelling,
        isEstimatedTimeRemainingVisible: false,
      },
    ].forEach(({ importStatus, isEstimatedTimeRemainingVisible }) => {
      it(`should ${
        isEstimatedTimeRemainingVisible ? 'show' : 'hide'
      } the estimated time remaining when the import status is ${importStatus}`, () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          id: '1',
          file: new File([''], 'test.zip'),
          progressValue: 50,
          estimatedTimeRemaining: 10,
          uploadStartTime: new Date().getTime(),
          importStatus: undefined,
          hasError: false,
        });
        importItemsFacade.importStatus = signal(importStatus);

        initComponent();

        const timeRemainingElement = fixture.debugElement.query(By.css('.estimated-time'));

        if (isEstimatedTimeRemainingVisible) {
          expect(timeRemainingElement).toBeTruthy();
        } else {
          expect(timeRemainingElement).toBeNull();
        }
      });
    });
  });

  describe('Cancel Import', () => {
    it('should cancel file import when cancel button is clicked', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      jest.spyOn(importItemsFacade, 'fileImportCancelled');
      initComponent();

      const cancelImportButton = fixture.debugElement.query(By.css('.buttons-area #cancel'))
        .nativeElement as HTMLButtonElement;
      cancelImportButton.click();

      expect(importItemsFacade.fileImportCancelled).toHaveBeenCalled();
    });

    it('should emit event to signify the import should be cancelled when the cancel button is clicked', () => {
      initComponent();
      jest.spyOn(component.cancelClicked, 'emit');

      const cancelImportButton = fixture.debugElement.query(By.css('.buttons-area #cancel'))
        .nativeElement as HTMLButtonElement;
      cancelImportButton.click();

      expect(component.cancelClicked.emit).toHaveBeenCalled();
    });

    it('should emit event to signify the import should be cancelled when the delete button is clicked during processing', () => {
      const selectedFile = {
        id: '1',
        file: new File([''], 'test.zip'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: ImportItemsStatus.awaitingFileUpload,
        hasError: false,
      };

      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal(selectedFile);
      importItemsFacade.importStatus = signal(ImportItemsStatus.dataStagingInProgress);
      jest.spyOn(importItemsFacade, 'fileImportCancelled');

      initComponent();

      const deleteButton = fixture.debugElement.query(By.css(`[data-test-button='deleteImport']`))
        .nativeElement as HTMLButtonElement;
      deleteButton.click();

      expect(importItemsFacade.fileImportCancelled).toHaveBeenCalled();
    });
  });

  describe('Error During Import', () => {
    const queryProgressBar = () =>
      fixture.debugElement.query(By.directive(DxProgressBarComponent)).injector.get(DxProgressBarComponent);

    describe('Progress Bar', () => {
      it('should mark the progress bar as invalid when an error has occured', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          file: {},
          hasError: true,
        } as any);

        initComponent();
        const progressBarComponent = queryProgressBar();

        expect(progressBarComponent.isValid).toBeFalsy();
      });

      it('should NOT mark the progress bar as invalid when an error has not occured', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          file: {},
          hasError: false,
        } as any);

        initComponent();
        const progressBarComponent = queryProgressBar();

        expect(progressBarComponent.isValid).toBeTruthy();
      });
    });

    describe('Error information', () => {
      it('should show an error icon when an error has occured', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({ file: {}, hasError: true } as any);

        initComponent();
        const errorIcon = fixture.debugElement.query(By.directive(SvgIconComponent)).injector.get(SvgIconComponent);

        expect(errorIcon.src).toEqual('/assets/estimation/images/info-outlined.svg');
      });

      it('should show an upload error message when an error occurs during upload', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({ file: {}, hasError: true } as any);
        importItemsFacade.importStatus = signal(ImportItemsStatus.awaitingFileUpload);

        initComponent();

        const errorTextDiv = fixture.debugElement.query(By.css(`[data-test-text='errorText']`))
          .nativeElement as HTMLDivElement;

        // using contains to better handle formatting changes which introduce whitespace
        expect(errorTextDiv.innerHTML).toContain('itemLibrary.importItems.errorUploading');
      });

      it('should show an processing error message when an error occurs during processing', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({ file: {}, hasError: true } as any);
        importItemsFacade.importStatus = signal(ImportItemsStatus.collectionExtractionInProgress);
        initComponent();

        const errorTextDiv = fixture.debugElement.query(By.css(`[data-test-text='errorText']`))
          .nativeElement as HTMLDivElement;

        expect(errorTextDiv.innerHTML).toContain('itemLibrary.importItems.errorProcessing');
      });

      it('should show a data already extracted error message when an error occurs during data extraction', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({ file: {}, hasError: true } as any);
        importItemsFacade.importStatus = signal(ImportItemsStatus.dataAlreadyExtracted);
        initComponent();

        const errorTextDiv = fixture.debugElement.query(By.css(`[data-test-text='errorText']`))
          .nativeElement as HTMLDivElement;

        expect(errorTextDiv.innerHTML).toEqual('itemLibrary.importItems.dataAlreadyExtractedError');
      });

      it('should NOT show an error icon and message when there is no error', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({
          file: {},
          hasError: false,
        } as any);

        initComponent();

        const errorIcon = fixture.debugElement.query(By.directive(SvgIconComponent));
        const errorText = fixture.debugElement.query(By.css(`[data-test-text='errorText']`));

        expect(errorIcon).toBeNull();
        expect(errorText).toBeNull();
      });
    });

    describe('Retry Import', () => {
      const queryRetryButton = () => fixture.debugElement.query(By.css(`[data-test-button='retryImport']`));
      const generateSelectedFile = (hasError) => {
        return {
          file: {},
          hasError: hasError,
        } as any;
      };
      it('should show the retry button when an error occurs during the upload stage', () => {
        const selectedFile = generateSelectedFile(true);
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal(selectedFile);
        importItemsFacade.importStatus = signal(ImportItemsStatus.awaitingFileUpload);

        initComponent();

        const retryImportButton = queryRetryButton();

        expect(retryImportButton).not.toBeNull();
      });

      it('should NOT show the retry button when no errors have occured', () => {
        const selectedFile = generateSelectedFile(false);
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal(selectedFile);
        initComponent();

        const retryImportButton = queryRetryButton();

        expect(retryImportButton).toBeNull();
      });

      it('should NOT show the retry button when an error has occured during file processing', () => {
        const selectedFile = generateSelectedFile(false);
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.importStatus = signal(ImportItemsStatus.collectionExtractionInProgress);
        importItemsFacade.selectedFile = signal(selectedFile);
        initComponent();

        const retryImportButton = queryRetryButton();

        expect(retryImportButton).toBeNull();
      });

      it('should action the import to be retried when the retry button is clicked', () => {
        const selectedFile = generateSelectedFile(true);
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal(selectedFile);
        jest.spyOn(importItemsFacade, 'retryImport');
        initComponent();

        const retryImportButton = queryRetryButton().nativeElement as HTMLButtonElement;
        retryImportButton.click();

        expect(importItemsFacade.retryImport).toHaveBeenCalled();
      });
    });
  });

  describe('Import Button', () => {
    const queryImportButton = () =>
      fixture.debugElement.query(By.css(`[data-test-button='import']`)).nativeElement as HTMLButtonElement;

    [
      { status: ImportItemsStatus.awaitingFileUpload, isDisabled: true },
      { status: ImportItemsStatus.fileExtractionInProgress, isDisabled: true },
      { status: ImportItemsStatus.fileExtractionCompleted, isDisabled: true },
      { status: ImportItemsStatus.fileExtractionFailed, isDisabled: true },
      { status: ImportItemsStatus.dataStagingInProgress, isDisabled: true },
      { status: ImportItemsStatus.dataStagingFailed, isDisabled: true },
      { status: ImportItemsStatus.dataStaged, isDisabled: false },
    ].forEach((testCase) => {
      it('should ONLY enable the import button when processing is complete', () => {
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        importItemsFacade.selectedFile = signal({ file: {} } as any);
        importItemsFacade.importStatus = signal(testCase.status);
        initComponent();

        const importButton = queryImportButton();

        expect(importButton.disabled).toEqual(testCase.isDisabled);
      });
    });

    it('should confirm the import when the import button is clicked', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal({ file: {} } as any);
      importItemsFacade.importStatus = signal(ImportItemsStatus.dataStaged);
      jest.spyOn(importItemsFacade, 'confirmImport');

      initComponent();

      const importButton = queryImportButton();
      importButton.click();

      expect(importItemsFacade.confirmImport).toHaveBeenCalled();
    });

    it('should close the dialog when the import button is clicked', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal({ file: {} } as any);
      importItemsFacade.importStatus = signal(ImportItemsStatus.dataStaged);
      initComponent();
      jest.spyOn(component.importClicked, 'emit');

      const importButton = queryImportButton();
      importButton.click();

      expect(component.importClicked.emit).toHaveBeenCalled();
    });
  });

  describe('Export Tool Button', () => {
    const queryExportToolButton = () =>
      fixture.debugElement.query(By.css(`[data-test-button='export-tool-download']`))
        .nativeElement as HTMLButtonElement;

    it('should navigate to the export tool', () => {
      initComponent();
      const windowSpy = jest.spyOn(window, 'open').mockReturnValue({} as Window);

      const exportToolButton = queryExportToolButton();
      exportToolButton.click();

      expect(windowSpy).toHaveBeenCalledWith('importItemsExportToolLink', '_blank');
    });

    it('should be visible when there is no selected file', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal(undefined);
      initComponent();

      const exportToolButton = queryExportToolButton();

      expect(exportToolButton).not.toBeNull();
    });
  });

  describe('Download Csv Guide Button', () => {
    const queryDownloadCsvGuideButton = () =>
      fixture.debugElement.query(By.css(`[data-test-button='download-csv-guide-button']`))
        .nativeElement as HTMLButtonElement;

    it('should download csv guide', () => {
      initComponent();

      fixture.componentRef.setInput('importOptionSelected', ImportOption.csvImport);
      fixture.detectChanges();

      const downloadFunctionSpy = jest.spyOn(component, 'onCsvGuideDownloadClicked');

      const downloadCsvGuideButton = queryDownloadCsvGuideButton();
      downloadCsvGuideButton.click();

      expect(downloadFunctionSpy).toHaveBeenCalled();
    });

    it('should be visible when there is no selected file', () => {
      const importItemsFacade = TestBed.inject(ImportItemsFacade);
      importItemsFacade.selectedFile = signal(undefined);
      initComponent();

      fixture.componentRef.setInput('importOptionSelected', ImportOption.csvImport);
      fixture.detectChanges();

      const downloadCsvGuideButton = queryDownloadCsvGuideButton();

      expect(downloadCsvGuideButton).not.toBeNull();
    });
  });

  describe('Columns mapping', () => {
    beforeEach(() => {
      initComponent();
      component.showColumnsMapping = true;
    });

    it('should show columns mapping area when the import option selected is csv import', () => {
      fixture.detectChanges();

      const columnsMapping = fixture.nativeElement.querySelector('.columns-mapping-area');
      expect(columnsMapping).toBeTruthy();
    });

    it(`should show "Don't import" as the first option in column options list`, async () => {
      fixture.componentRef.setInput('importOptionSelected', ImportOption.csvImport);
      const file = new File(['Description,Supplier,Total price'], 'test.csv', { type: 'text/csv' });
      await component.onFileUploadValueChanged({ value: [file] });
      fixture.detectChanges();

      expect(component.csvFileHeaderOptions[0]).toEqual(expect.objectContaining({ value: null, isDefault: true }));
    });

    it('should save column mapping when user selects a column to map', () => {
      component.onMappingChanged({ key: 'description', required: true }, { value: 'Description' });
      fixture.detectChanges();
      expect(component.columnMappings['description']).toEqual('Description');
    });

    it('should disable column options that have already been mapped', () => {
      component.csvFileHeaderOptions = [
        { label: "<Don't import this column>", value: null, isDefault: true, disabled: false },
        { label: 'Description', value: 'Description', isDefault: false, disabled: false },
        { label: 'Supplier', value: 'Supplier', isDefault: false, disabled: false },
      ];
      component.onMappingChanged({ key: 'description', required: true }, { value: 'Description' });
      fixture.detectChanges();

      const descriptionOption = component.csvFileHeaderOptions.find((o) => o.value === 'Description');
      expect(descriptionOption?.disabled).toBe(true);
    });

    it('should enable column option if the mapping is removed', () => {
      component.csvFileHeaderOptions = [
        { label: "<Don't import this column>", value: null, isDefault: true, disabled: false },
        { label: 'Description', value: 'Description', isDefault: false, disabled: true },
        { label: 'Supplier', value: 'Supplier', isDefault: false, disabled: false },
      ];
      component.onMappingChanged({ key: 'itemSupplier', required: false }, { value: 'Supplier' });
      fixture.detectChanges();

      const descriptionOption = component.csvFileHeaderOptions.find((o) => o.value === 'Description');
      expect(descriptionOption?.disabled).toBe(false);
    });

    it('should remove mapping if the user clears a mapped column', () => {
      component.csvFileHeaderOptions = [
        { label: "<Don't import this column>", value: null, isDefault: true, disabled: false },
        { label: 'Description', value: 'Description', isDefault: false, disabled: true },
        { label: 'Total price', value: 'Total price', isDefault: false, disabled: true },
      ];
      component.columnMappings = {
        description: 'Description',
      };
      component.onMappingChanged({ key: 'description', required: true }, { value: '' });
      fixture.detectChanges();
      expect(component.columnMappings['description']).toBeUndefined();
    });

    it('should show validation error if "dont import column" option is selected for a required column', () => {
      component.showColumnsMapping = true;
      component.invalidMappingKeys = new Set(['description']);
      fixture.detectChanges();
      const errorMessage = fixture.debugElement.query(By.css(`[data-test-text='mappingErrorMessage']`))
        .nativeElement as HTMLDivElement;
      expect(errorMessage.innerHTML).toContain('itemLibrary.importItems.columnsMapping.fieldRequired');
    });

    it('should record invalid mapping keys when no valid option is selected for a required column', () => {
      component.onMappingChanged({ key: 'description', required: true }, { value: null });
      fixture.detectChanges();
      expect(component.invalidMappingKeys.has('description')).toBe(true);
    });

    it('should record invalid mapping keys for all required columns that are not mapped when user clicks continue button', () => {
      fixture.detectChanges();
      component.onColumnsMappingConfirmed();

      expect(component.invalidMappingKeys.has('topLevelFolder')).toBe(true);
      expect(component.invalidMappingKeys.has('description')).toBe(true);
      expect(component.invalidMappingKeys.has('measureType')).toBe(true);
    });

    [
      { region: 'UK', isUkLicense: true },
      { region: 'NA', isUkLicense: false },
    ].forEach(({ region, isUkLicense }) => {
      it(`should replace priceCode column mapping key with ${region === 'UK' ? 'tsi' : 'upc'} for ${region} region`, () => {
        isUkLicenseSignal.set(isUkLicense);
        const file = new File(['Description,Supplier,Total price,Price code'], 'test.csv', { type: 'text/csv' });
        component.pendingFile = file;
        component.onMappingChanged({ key: 'topLevelFolder', required: true }, { value: 'Top Level Folder' });
        component.onMappingChanged({ key: 'description', required: true }, { value: 'Description' });
        component.onMappingChanged({ key: 'measureType', required: true }, { value: 'Total price' });
        component.onMappingChanged({ key: 'priceCode', required: false }, { value: 'Price code' });
        fixture.detectChanges();
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        jest.spyOn(importItemsFacade, 'startImport');

        const continueImportButton = fixture.debugElement.query(By.css(`[data-test-button='continue']`))
          .nativeElement as HTMLButtonElement;
        continueImportButton.click();

        expect(component.columnMappings['priceCode']).toBeUndefined();
        expect(component.columnMappings[region === 'UK' ? 'tsi' : 'upc']).toEqual('Price code');
      });

      it('should not emit start file import event when columns mapping is not completed and user clicks continue button', () => {
        fixture.detectChanges();
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        jest.spyOn(importItemsFacade, 'startImport');

        component.onColumnsMappingConfirmed();
        expect(importItemsFacade.startImport).not.toHaveBeenCalled();
      });

      it(`should emit start file import event when columns mapping is completed`, () => {
        const file = new File(['Description,Supplier,Total price'], 'test.csv', { type: 'text/csv' });
        component.pendingFile = file;
        component.onMappingChanged({ key: 'topLevelFolder', required: true }, { value: 'Top Level Folder' });
        component.onMappingChanged({ key: 'description', required: true }, { value: 'Description' });
        component.onMappingChanged({ key: 'measureType', required: true }, { value: 'Total price' });
        fixture.detectChanges();
        const importItemsFacade = TestBed.inject(ImportItemsFacade);
        jest.spyOn(importItemsFacade, 'startImport');

        const continueImportButton = fixture.debugElement.query(By.css(`[data-test-button='continue']`))
          .nativeElement as HTMLButtonElement;
        continueImportButton.click();

        expect(importItemsFacade.startImport).toHaveBeenCalledWith(file, component.columnMappings);
      });

      describe('searchColumns', () => {
        it('should return true when item is default regardless of term', () => {
          const item = { label: 'Any Label', value: null, isDefault: true };
          expect(component.searchColumns('xyz', item)).toBe(true);
        });

        it('should return true when label contains the search term (case-insensitive)', () => {
          const item = { label: 'Description', value: 'Description', isDefault: false };
          expect(component.searchColumns('desc', item)).toBe(true);
        });

        it('should return false when label does not contain the search term', () => {
          const item = { label: 'Description', value: 'Description', isDefault: false };
          expect(component.searchColumns('price', item)).toBe(false);
        });
      });

      describe('helper text metadata', () => {
        it('should mark helper text columns from the shared mep column metadata', () => {
          expect(component.mepColumns.find((column) => column.key === 'topLevelFolder')?.hasHelperText).toBe(true);
          expect(component.mepColumns.find((column) => column.key === 'unitPrice')?.hasHelperText).toBe(true);
          expect(component.mepColumns.find((column) => column.key === 'priceCode')?.hasHelperText).toBe(true);
        });

        it('should leave non-helper columns without helper metadata when no tooltip copy exists', () => {
          expect(component.mepColumns.find((column) => column.key === 'catalogNumber')?.hasHelperText).toBeFalsy();
          expect(component.mepColumns.find((column) => column.key === 'description')?.hasHelperText).toBeFalsy();
          expect(component.mepColumns.find((column) => column.key === 'size')?.hasHelperText).toBeFalsy();
          expect(component.mepColumns.find((column) => column.key === 'necaNormal')?.hasHelperText).toBeFalsy();
        });
      });

      describe('helper text rendering', () => {
        it('should render the tooltip trigger when the column includes helper text', () => {
          fixture.detectChanges();

          const trigger = fixture.nativeElement.querySelector('#icon-target-topLevelFolder') as HTMLSpanElement;
          const tooltips = fixture.debugElement
            .queryAll(By.directive(DxTooltipComponent))
            .map((debugElement) => debugElement.injector.get(DxTooltipComponent));

          expect(trigger).toBeTruthy();
          expect(trigger.getAttribute('aria-label')).toContain(
            'itemLibrary.importItems.columnsMapping.tooltip.topLevelFolder'
          );
          expect(tooltips.some((tooltip) => tooltip.target === '#icon-target-topLevelFolder')).toBe(true);
        });

        it('should not render the tooltip trigger when the column excludes helper text', () => {
          fixture.detectChanges();

          const trigger = fixture.nativeElement.querySelector('#icon-target-manufacturer');
          const tooltips = fixture.debugElement
            .queryAll(By.directive(DxTooltipComponent))
            .map((debugElement) => debugElement.injector.get(DxTooltipComponent));

          expect(trigger).toBeNull();
          expect(tooltips.some((tooltip) => tooltip.target === '#icon-target-manufacturer')).toBe(false);
        });
      });

      describe('extractCsvFileHeaders', () => {
        afterAll(() => {
          jest.restoreAllMocks();
        });

        if (typeof Blob.prototype.text !== 'function') {
          Blob.prototype.text = function () {
            return new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = () => reject(reader.error);
              reader.readAsText(this);
            });
          };
        }

        it('should return headers from a simple CSV', async () => {
          const content = 'Description,Supplier,Total price\nType,30,Material';
          const file = new File([content], 'test.csv', { type: 'text/csv' });
          const headers = await (component as any).extractCsvFileHeaders(file);
          expect(headers).toEqual(['Description', 'Supplier', 'Total price']);
        });

        it('should return empty array when parsing fails', async () => {
          const file = new File([''], 'test.csv', { type: 'text/csv' });
          jest.spyOn(file, 'text').mockRejectedValue(new Error('Simulated file read error'));
          const headers = await (component as any).extractCsvFileHeaders(file);
          expect(headers).toEqual([]);
        });
      });

      describe('onMappingRowsScrolled', () => {
        const mockContainerRect = { top: 100, bottom: 400 };
        let rafCallback: FrameRequestCallback;

        beforeEach(() => {
          jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            rafCallback = cb;
            return 1;
          });
          (component as any).mappingRowsContainer = () => ({
            nativeElement: {
              getBoundingClientRect: () => mockContainerRect,
            },
          });
        });

        [
          {
            triggerRect: { top: 150, bottom: 180 },
            shouldClose: false,
            shouldAdjust: true,
            description: 'visible within container',
          },
          {
            triggerRect: { top: 50, bottom: 80 },
            shouldClose: true,
            shouldAdjust: false,
            description: 'scrolled above visible area',
          },
          {
            triggerRect: { top: 450, bottom: 480 },
            shouldClose: true,
            shouldAdjust: false,
            description: 'scrolled below visible area',
          },
        ].forEach(({ triggerRect, shouldClose, shouldAdjust, description }) => {
          it(`should ${shouldAdjust ? 'adjust position' : 'close dropdown'} when trigger is ${description}`, () => {
            const mockClose = jest.fn();
            const mockAdjustPosition = jest.fn();
            const mockOpenSelect = {
              isOpen: () => true,
              close: mockClose,
              element: { getBoundingClientRect: () => triggerRect },
              dropdownPanel: () => ({ adjustPosition: mockAdjustPosition }),
            };

            (component as any).mappingSelects = () => [mockOpenSelect];

            component.onMappingRowsScrolled();
            rafCallback(0);

            expect(mockClose).toHaveBeenCalledTimes(shouldClose ? 1 : 0);
            expect(mockAdjustPosition).toHaveBeenCalledTimes(shouldAdjust ? 1 : 0);
          });
        });

        it('should not process closed dropdowns during scroll', () => {
          const mockAdjustPosition = jest.fn();
          const mockClose = jest.fn();
          const mockClosedSelect = {
            isOpen: () => false,
            close: mockClose,
            element: { getBoundingClientRect: () => ({ top: 150, bottom: 180 }) },
            dropdownPanel: () => ({ adjustPosition: mockAdjustPosition }),
          };

          (component as any).mappingSelects = () => [mockClosedSelect];

          component.onMappingRowsScrolled();
          rafCallback(0);

          expect(mockAdjustPosition).not.toHaveBeenCalled();
          expect(mockClose).not.toHaveBeenCalled();
        });

        it('should not throw when mappingRowsContainer is undefined', () => {
          (component as any).mappingRowsContainer = () => undefined;

          component.onMappingRowsScrolled();

          expect(() => rafCallback(0)).not.toThrow();
        });
      });
    });

    describe('NECA columns visibility by region', () => {
      const necaColumnKeys = ['necaNormal', 'necaDifficult', 'necaVeryDifficult'];

      beforeEach(() => {
        initComponent();
      });

      it('should NOT include NECA columns in regularColumns when user is not NA licensed', () => {
        isNALicenseSignal.set(false);

        const columnKeys = component.regularColumns().map((c) => c.key);

        necaColumnKeys.forEach((key) => {
          expect(columnKeys).not.toContain(key);
        });
      });

      it('should include NECA columns in regularColumns when user is NA licensed', () => {
        isNALicenseSignal.set(true);

        const columnKeys = component.regularColumns().map((c) => c.key);

        necaColumnKeys.forEach((key) => {
          expect(columnKeys).toContain(key);
        });
      });
    });
  });
});
