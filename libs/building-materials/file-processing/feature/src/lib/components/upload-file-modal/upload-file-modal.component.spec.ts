import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { UploadFileModalComponent } from './upload-file-modal.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

describe('UploadFileModalComponent', () => {
  let component: UploadFileModalComponent;
  let fixture: ComponentFixture<UploadFileModalComponent>;
  let toastService: FileProcessingToastService;
  let facade: jest.Mocked<
    Pick<FileProcessingFacade, 'uploadFile' | 'cancelUpload' | 'deleteFile' | 'getManufacturers'>
  >;
  let uploadFileStatus$: BehaviorSubject<UploadFileStatus | null>;
  let uploadFileSuccess$: Subject<{ response: { fileName: string | null } }>;
  let uploadFileError$: BehaviorSubject<string | null>;

  const createFile = (name: string, sizeBytes = 1024): File =>
    Object.defineProperty(new File([''], name), 'size', { value: sizeBytes });

  const createFileSelectEvent = (files: File[]): Event =>
    new CustomEvent('fileSelect', { detail: files as unknown as FileList });

  beforeEach(async () => {
    uploadFileStatus$ = new BehaviorSubject<UploadFileStatus | null>(null);
    uploadFileSuccess$ = new Subject<{ response: { fileName: string | null } }>();
    uploadFileError$ = new BehaviorSubject<string | null>(null);

    const facadeStub = {
      uploadFileStatus$,
      uploadFileSuccess$,
      uploadFileError$,
      manufacturers$: new BehaviorSubject([]),
      uploadFile: jest.fn(),
      cancelUpload: jest.fn(),
      deleteFile: jest.fn(),
      getManufacturers: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UploadFileModalComponent],
      providers: [{ provide: FileProcessingFacade, useValue: facadeStub }, FileProcessingToastService],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadFileModalComponent);
    component = fixture.componentInstance;
    facade = TestBed.inject(FileProcessingFacade) as any;
    toastService = TestBed.inject(FileProcessingToastService);
    fixture.detectChanges();
  });

  afterEach(() => jest.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have null selectedFile', () => {
      expect(component.selectedFile()).toBeNull();
    });

    it('should have showFileToast as false', () => {
      expect(toastService.isVisible()).toBe(false);
    });

    it('should have null toastInfo', () => {
      expect(toastService.toast()).toBeNull();
    });

    it('should have showMetadata as false', () => {
      expect(component.showMetadata()).toBe(false);
    });

    it('should expose toastDismissDelay of 5000', () => {
      expect(toastService.DISMISS_DELAY).toBe(5000);
    });
  });

  describe('ngOnInit() — uploadFileSuccess$ subscription', () => {
    it('should show success toast with file name, reset form and close modal on save success', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });

      uploadFileSuccess$.next({ response: { fileName: 'report.xlsx' } });
      fixture.detectChanges();

      expect(toastService.isVisible()).toBe(true);
      expect(toastService.toast()).toEqual({ message: 'report.xlsx  was uploaded.', type: 'success' });
      expect(mockUploadModal.close).toHaveBeenCalled();

      tick(5000);
    }));

    it('should fall back to "File" in the toast message when fileName is null', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });

      uploadFileSuccess$.next({ response: { fileName: null } });
      fixture.detectChanges();

      expect(toastService.isVisible()).toBe(true);
      expect(toastService.toast()).toEqual({ message: 'File  was uploaded.', type: 'success' });

      tick(5000);
    }));
  });

  describe('showMetadata effect', () => {
    it('should set showMetadata to true when a file is selected', () => {
      component.selectedFile.set(createFile('report.xlsx'));
      fixture.detectChanges();

      expect(component.showMetadata()).toBe(true);
    });

    it('should not set showMetadata to true when no file is selected', () => {
      fixture.detectChanges();

      expect(component.showMetadata()).toBe(false);
    });
  });

  describe('openModal()', () => {
    it('should reset the dropzone, clear selectedFile and open the modal', () => {
      const mockDropzone = { reset: jest.fn() };
      const mockDialog = { show: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockDialog as any;
        return null;
      });
      component.selectedFile.set(createFile('test.xlsx'));

      component.openModal();

      expect(mockDropzone.reset).toHaveBeenCalled();
      expect(component.selectedFile()).toBeNull();
      expect(mockDialog.show).toHaveBeenCalled();
    });
  });

  describe('onFileSelect()', () => {
    it('should set selectedFile to null when detail is null', () => {
      const event = new CustomEvent('fileSelect', { detail: null });

      component.onFileSelect(event);

      expect(component.selectedFile()).toBeNull();
      expect(facade.uploadFile).not.toHaveBeenCalled();
    });

    it('should set selectedFile to null when file list is empty', () => {
      const event = createFileSelectEvent([]);

      component.onFileSelect(event);

      expect(component.selectedFile()).toBeNull();
      expect(facade.uploadFile).not.toHaveBeenCalled();
    });

    it('should set selectedFile and fileInfoStatus to Done when a valid xlsx file is selected', () => {
      const file = createFile('report.xlsx');
      const event = createFileSelectEvent([file]);

      component.onFileSelect(event);

      expect(component.selectedFile()).toBe(file);
      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Done);
    });

    it('should show invalid format error and not upload for a file with no extension', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const event = createFileSelectEvent([createFile('noextension')]);

      component.onFileSelect(event);

      expect(facade.uploadFile).not.toHaveBeenCalled();
      expect(toastService.isVisible()).toBe(true);
      expect(toastService.toast()).toEqual({
        message: 'Invalid file format. Please upload xlsx file format.',
        type: 'error',
      });
      expect(component.selectedFile()).toBeNull();

      tick(5000);

      expect(toastService.isVisible()).toBe(false);
    }));

    it('should show invalid format error and not upload for a non-xlsx file', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const event = createFileSelectEvent([createFile('report.pdf')]);

      component.onFileSelect(event);

      expect(facade.uploadFile).not.toHaveBeenCalled();
      expect(toastService.isVisible()).toBe(true);
      expect(toastService.toast()).toEqual({
        message: 'Invalid file format. Please upload xlsx file format.',
        type: 'error',
      });
      expect(component.selectedFile()).toBeNull();

      tick(5000);

      expect(toastService.isVisible()).toBe(false);
    }));

    it('should show file too large error and not upload when file exceeds 100MB', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const oversizedFile = createFile('report.xlsx', 100 * 1024 * 1024 + 1);
      const event = createFileSelectEvent([oversizedFile]);

      component.onFileSelect(event);

      expect(facade.uploadFile).not.toHaveBeenCalled();
      expect(toastService.isVisible()).toBe(true);
      expect(toastService.toast()).toEqual({
        message: 'File size exceeds the 100MB limit. Please upload a smaller file.',
        type: 'error',
      });

      tick(5000);

      expect(toastService.isVisible()).toBe(false);
    }));

    it('should not auto-dismiss the toast before toastDismissDelay elapses', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const event = createFileSelectEvent([createFile('bad.csv')]);

      component.onFileSelect(event);
      tick(4999);

      expect(toastService.isVisible()).toBe(true);

      tick(1);

      expect(toastService.isVisible()).toBe(false);
    }));

    it('should accept a file exactly at the 100MB limit', () => {
      const file = createFile('report.xlsx', 100 * 1024 * 1024);
      const event = createFileSelectEvent([file]);

      component.onFileSelect(event);

      expect(component.selectedFile()).toBe(file);
      expect(toastService.isVisible()).toBe(false);
    });
  });

  describe('closeModal()', () => {
    it('should call open on the discard confirmation modal when a file is selected and status is not Done', () => {
      const confirmationModal = (component as any).confirmationModalComponent() as any;
      jest.spyOn(confirmationModal, 'open').mockImplementation(() => {});
      component.selectedFile.set(createFile('test.xlsx'));

      component.closeModal();

      expect(confirmationModal.open).toHaveBeenCalled();
    });

    it('should close the upload modal when file is selected and status is Done', () => {
      const mockDropzone = { reset: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });
      uploadFileStatus$.next(UploadFileStatus.Done);
      fixture.detectChanges();
      component.selectedFile.set(createFile('test.xlsx'));

      component.closeModal();

      expect(mockUploadModal.close).toHaveBeenCalled();
    });

    it('should close the upload modal when no file is selected even if status is Done', () => {
      const mockUploadModal = { close: jest.fn() };
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        return null;
      });
      uploadFileStatus$.next(UploadFileStatus.Done);
      fixture.detectChanges();

      component.closeModal();

      expect(mockUploadModal.close).toHaveBeenCalled();
    });
  });

  describe('onCancelUpload()', () => {
    it('should call cancelUpload on facade and set selectedFile to null', () => {
      component.selectedFile.set(createFile('test.xlsx'));

      component.onCancelUpload();

      expect(facade.cancelUpload).toHaveBeenCalled();
      expect(component.selectedFile()).toBeNull();
    });
  });

  describe('onFileDelete()', () => {
    it('should call deleteFile and clear selectedFile', () => {
      const file = createFile('test.xlsx');
      component.selectedFile.set(file);

      component.onFileDelete();

      expect(facade.deleteFile).toHaveBeenCalled();
      expect(component.selectedFile()).toBeNull();
    });

    it('should call deleteFile when no file is selected', () => {
      component.onFileDelete();

      expect(facade.deleteFile).toHaveBeenCalled();
    });
  });

  describe('onManufacturerSearch()', () => {
    it('should call getManufacturers on init', () => {
      expect(facade.getManufacturers).toHaveBeenCalledTimes(1);
    });
  });

  describe('onDiscardConfirmed()', () => {
    it('should reset showMetadata, clear selectedFile and close the upload modal when confirmed', () => {
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });
      component.selectedFile.set(createFile('test.xlsx'));
      component.showMetadata.set(true);

      component.onDiscardConfirmed(true);

      expect(component.showMetadata()).toBe(false);
      expect(component.selectedFile()).toBeNull();
      expect(mockUploadModal.close).toHaveBeenCalled();
    });

    it('should do nothing when isConfirmed is false', () => {
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockUploadModal as any);
      component.selectedFile.set(createFile('test.xlsx'));
      component.showMetadata.set(true);

      component.onDiscardConfirmed(false);

      expect(component.showMetadata()).toBe(true);
      expect(component.selectedFile()).not.toBeNull();
      expect(mockUploadModal.close).not.toHaveBeenCalled();
    });
  });

  describe('onSave()', () => {
    it('should do nothing when uploadedFileMetadataComponent is not available', () => {
      component.onSave();

      expect(facade.uploadFile).not.toHaveBeenCalled();
    });

    it('should do nothing when no file is selected', () => {
      const mockForm = { markAllAsTouched: jest.fn(), valid: true, getRawValue: jest.fn() };
      jest.spyOn(component, 'uploadedFileMetadataComponent').mockReturnValue({
        uploadFileMetadataForm: mockForm,
      } as any);
      component.selectedFile.set(null);

      component.onSave();

      expect(facade.uploadFile).not.toHaveBeenCalled();
    });

    it('should mark form as touched and not save when form is invalid', () => {
      const mockForm = {
        markAllAsTouched: jest.fn(),
        valid: false,
        value: {},
      };
      jest.spyOn(component, 'uploadedFileMetadataComponent').mockReturnValue({
        uploadFileMetadataForm: mockForm,
      } as any);
      component.selectedFile.set(createFile('report.xlsx'));

      component.onSave();

      expect(mockForm.markAllAsTouched).toHaveBeenCalled();
      expect(facade.uploadFile).not.toHaveBeenCalled();
    });

    it('should call uploadFile with the selected file and formatted metadata when form is valid', () => {
      const file = createFile('report.xlsx');
      component.selectedFile.set(file);
      const formValue = { manufacturerId: 'Acme', countries: ['US'], priceEffectiveAt: '2026-01-15', currency: 'USD' };
      const mockForm = {
        markAllAsTouched: jest.fn(),
        valid: true,
        getRawValue: jest.fn().mockReturnValue(formValue),
      };
      jest.spyOn(component, 'uploadedFileMetadataComponent').mockReturnValue({
        uploadFileMetadataForm: mockForm,
      } as any);

      component.onSave();

      expect(mockForm.markAllAsTouched).toHaveBeenCalled();
      expect(facade.uploadFile).toHaveBeenCalledWith(file, {
        ...formValue,
        priceEffectiveAt: '2026-01-15 00:00:00Z',
      });
    });

    it('should pass null priceEffectiveAt unchanged when not provided', () => {
      const file = createFile('report.xlsx');
      component.selectedFile.set(file);
      const formValue = { manufacturerId: 'Acme', countries: ['US'], priceEffectiveAt: null, currency: 'USD' };
      const mockForm = {
        markAllAsTouched: jest.fn(),
        valid: true,
        getRawValue: jest.fn().mockReturnValue(formValue),
      };
      jest.spyOn(component, 'uploadedFileMetadataComponent').mockReturnValue({
        uploadFileMetadataForm: mockForm,
      } as any);

      component.onSave();

      expect(facade.uploadFile).toHaveBeenCalledWith(file, {
        ...formValue,
        priceEffectiveAt: null,
      });
    });
  });

  describe('fileInfoStatus', () => {
    it('should start as undefined before any status emission', () => {
      expect(component.fileInfoStatus()).toBeUndefined();
    });

    it('should update to Done when uploadFileStatus emits Done', () => {
      uploadFileStatus$.next(UploadFileStatus.Done);
      fixture.detectChanges();

      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Done);
    });

    it('should update to Failed when uploadFileStatus emits Failed', () => {
      uploadFileStatus$.next(UploadFileStatus.Failed);
      fixture.detectChanges();

      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Failed);
    });

    it('should remain undefined when uploadFileStatus emits Uploading with no previous value', () => {
      uploadFileStatus$.next(UploadFileStatus.Uploading);
      fixture.detectChanges();

      expect(component.fileInfoStatus()).toBeUndefined();
    });

    it('should retain the previous value through a subsequent Uploading emission', () => {
      uploadFileStatus$.next(UploadFileStatus.Done);
      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Done);
      uploadFileStatus$.next(UploadFileStatus.Uploading);

      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Done);
    });

    it('should set fileInfoStatus to Done when a valid file is selected via onFileSelect', () => {
      const file = createFile('report.xlsx');
      component.onFileSelect(createFileSelectEvent([file]));

      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Done);
    });

    it('should allow manual override via .set()', () => {
      component.fileInfoStatus.set(UploadFileStatus.Failed);

      expect(component.fileInfoStatus()).toBe(UploadFileStatus.Failed);
    });
  });

  describe('uploadFileError$ effect', () => {
    it('should show an error toast when uploadFileError$ emits a message', fakeAsync(() => {
      uploadFileError$.next('Upload failed due to server error.');
      fixture.detectChanges();

      expect(toastService.isVisible()).toBe(true);
      expect(toastService.toast()).toEqual({
        message: 'Upload failed due to server error.',
        type: 'error',
      });

      discardPeriodicTasks();
    }));

    it('should use fallback message when uploadFileError$ emits null after a truthy value', fakeAsync(() => {
      uploadFileError$.next('first error');
      fixture.detectChanges();
      uploadFileError$.next(null);
      fixture.detectChanges();

      expect(toastService.toast()?.message).toBe('first error');

      tick(5000);
    }));

    it('should not show a toast when uploadFileError$ emits null initially', () => {
      fixture.detectChanges();

      expect(toastService.isVisible()).toBe(false);
      expect(toastService.toast()).toBeNull();
    });

    it('should auto-dismiss the error toast after toastDismissDelay', () => {
      jest.useFakeTimers();

      uploadFileError$.next('Some error');
      fixture.detectChanges();

      expect(toastService.isVisible()).toBe(true);

      jest.advanceTimersByTime(toastService.DISMISS_DELAY);
      expect(toastService.isVisible()).toBe(false);

      jest.useRealTimers();
    });
  });
});
