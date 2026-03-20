import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { UploadFileModalComponent } from './upload-file-modal.component';

describe('UploadFileModalComponent', () => {
  let component: UploadFileModalComponent;
  let fixture: ComponentFixture<UploadFileModalComponent>;
  let facade: jest.Mocked<
    Pick<FileProcessingFacade, 'uploadFile' | 'cancelUpload' | 'deleteFile' | 'getManufacturers' | 'saveFileMetadata'>
  >;
  let uploadFileStatus$: BehaviorSubject<UploadFileStatus | null>;
  let saveFileMetadataSuccess$: Subject<{ response: { fileName: string | null } }>;

  const createFile = (name: string, sizeBytes = 1024): File =>
    Object.defineProperty(new File([''], name), 'size', { value: sizeBytes });

  const createFileSelectEvent = (files: File[]): Event =>
    new CustomEvent('fileSelect', { detail: files as unknown as FileList });

  beforeEach(async () => {
    uploadFileStatus$ = new BehaviorSubject<UploadFileStatus | null>(null);
    saveFileMetadataSuccess$ = new Subject<{ response: { fileName: string | null } }>();

    const facadeStub = {
      uploadFileStatus$,
      saveFileMetadataSuccess$,
      manufacturers$: new BehaviorSubject([]),
      uploadFile: jest.fn(),
      cancelUpload: jest.fn(),
      deleteFile: jest.fn(),
      getManufacturers: jest.fn(),
      saveFileMetadata: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UploadFileModalComponent],
      providers: [{ provide: FileProcessingFacade, useValue: facadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadFileModalComponent);
    component = fixture.componentInstance;
    facade = TestBed.inject(FileProcessingFacade) as any;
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
      expect(component.showFileToast()).toBe(false);
    });

    it('should have null toastInfo', () => {
      expect(component.toastInfo()).toBeNull();
    });

    it('should have showMetadata as false', () => {
      expect(component.showMetadata()).toBe(false);
    });

    it('should expose toastDismissDelay of 5000', () => {
      expect(component.toastDismissDelay).toBe(5000);
    });
  });

  describe('ngOnInit() — saveFileMetadataSuccess$ subscription', () => {
    it('should show success toast with file name, reset form and close modal on save success', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });

      saveFileMetadataSuccess$.next({ response: { fileName: 'report.xlsx' } });
      fixture.detectChanges();

      expect(component.showFileToast()).toBe(true);
      expect(component.toastInfo()).toEqual({ message: 'report.xlsx  was uploaded.', type: 'success' });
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

      saveFileMetadataSuccess$.next({ response: { fileName: null } });
      fixture.detectChanges();

      expect(component.showFileToast()).toBe(true);
      expect(component.toastInfo()).toEqual({ message: 'File  was uploaded.', type: 'success' });

      tick(5000);
    }));
  });

  describe('showMetadata effect', () => {
    it('should set showMetadata to true when file is selected and status is Done', () => {
      component.selectedFile.set(createFile('report.xlsx'));
      uploadFileStatus$.next(UploadFileStatus.Done);
      fixture.detectChanges();

      expect(component.showMetadata()).toBe(true);
    });

    it('should not set showMetadata to true when file is selected but status is not Done', () => {
      component.selectedFile.set(createFile('report.xlsx'));
      uploadFileStatus$.next(UploadFileStatus.Uploading);
      fixture.detectChanges();

      expect(component.showMetadata()).toBe(false);
    });

    it('should not set showMetadata to true when status is Done but no file is selected', () => {
      uploadFileStatus$.next(UploadFileStatus.Done);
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

    it('should call uploadFile when a valid xlsx file is selected', () => {
      const file = createFile('report.xlsx');
      const event = createFileSelectEvent([file]);

      component.onFileSelect(event);

      expect(component.selectedFile()).toBe(file);
      expect(facade.uploadFile).toHaveBeenCalledWith(file);
    });

    it('should show invalid format error and not upload for a non-xlsx file', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const event = createFileSelectEvent([createFile('report.pdf')]);

      component.onFileSelect(event);

      expect(facade.uploadFile).not.toHaveBeenCalled();
      expect(component.showFileToast()).toBe(true);
      expect(component.toastInfo()).toEqual({
        message: 'Invalid file format. Please upload xlsx file format.',
        type: 'error',
      });
      expect(component.selectedFile()).toBeNull();

      tick(5000);

      expect(component.showFileToast()).toBe(false);
    }));

    it('should show file too large error and not upload when file exceeds 100MB', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const oversizedFile = createFile('report.xlsx', 100 * 1024 * 1024 + 1);
      const event = createFileSelectEvent([oversizedFile]);

      component.onFileSelect(event);

      expect(facade.uploadFile).not.toHaveBeenCalled();
      expect(component.showFileToast()).toBe(true);
      expect(component.toastInfo()).toEqual({
        message: 'File size exceeds the 100MB limit. Please upload a smaller file.',
        type: 'error',
      });

      tick(5000);

      expect(component.showFileToast()).toBe(false);
    }));

    it('should not auto-dismiss the toast before toastDismissDelay elapses', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const event = createFileSelectEvent([createFile('bad.csv')]);

      component.onFileSelect(event);
      tick(4999);

      expect(component.showFileToast()).toBe(true);

      tick(1);

      expect(component.showFileToast()).toBe(false);
    }));

    it('should accept a file exactly at the 100MB limit', () => {
      const file = createFile('report.xlsx', 100 * 1024 * 1024);
      const event = createFileSelectEvent([file]);

      component.onFileSelect(event);

      expect(facade.uploadFile).toHaveBeenCalledWith(file);
      expect(component.showFileToast()).toBe(false);
    });
  });

  describe('closeModal()', () => {
    it('should close the upload modal, reset showMetadata and clear selectedFile when status is not Done', () => {
      const mockDropzone = { reset: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });
      component.selectedFile.set(createFile('test.xlsx'));
      component.showMetadata.set(true);

      component.closeModal();

      expect(mockUploadModal.close).toHaveBeenCalled();
      expect(component.showMetadata()).toBe(false);
      expect(component.selectedFile()).toBeNull();
    });

    it('should open the discard modal when file is selected and upload status is Done', () => {
      const mockDiscardModal = { showModal: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDiscardModal as any);
      uploadFileStatus$.next(UploadFileStatus.Done);
      fixture.detectChanges();
      component.selectedFile.set(createFile('test.xlsx'));

      component.closeModal();

      expect(mockDiscardModal.showModal).toHaveBeenCalled();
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
    it('should call getManufacturers with the provided search text', () => {
      component.onManufacturerSearch('acme');

      expect(facade.getManufacturers).toHaveBeenCalledWith('acme');
    });
  });

  describe('closeDiscardModal()', () => {
    it('should close the discard modal', () => {
      const mockDiscardModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDiscardModal as any);

      component.closeDiscardModal();

      expect(mockDiscardModal.close).toHaveBeenCalled();
    });
  });

  describe('discardChanges()', () => {
    it('should reset showMetadata, clear selectedFile, close the discard modal and close the upload modal', () => {
      const mockDiscardModal = { close: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#discard-upload-modal') return mockDiscardModal as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });
      component.selectedFile.set(createFile('test.xlsx'));
      component.showMetadata.set(true);

      component.discardChanges();

      expect(component.showMetadata()).toBe(false);
      expect(component.selectedFile()).toBeNull();
      expect(mockDiscardModal.close).toHaveBeenCalled();
      expect(mockUploadModal.close).toHaveBeenCalled();
    });
  });

  describe('onSave()', () => {
    it('should do nothing when uploadedFileMetadataComponent is not available', () => {
      component.onSave();

      expect(facade.saveFileMetadata).not.toHaveBeenCalled();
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

      component.onSave();

      expect(mockForm.markAllAsTouched).toHaveBeenCalled();
      expect(facade.saveFileMetadata).not.toHaveBeenCalled();
    });

    it('should mark form as touched and save when form is valid', () => {
      const formValue = { manufacturerId: 'Acme', countries: ['US'], priceEffectiveAt: '01/15/2026', currency: 'USD' };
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
      expect(facade.saveFileMetadata).toHaveBeenCalledWith({
        ...formValue,
        priceEffectiveAt: '2026-01-15T00:00:00Z',
      });
    });
  });
});
