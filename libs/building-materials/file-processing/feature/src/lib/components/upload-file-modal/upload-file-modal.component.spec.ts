import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { UploadFileModalComponent } from './upload-file-modal.component';

describe('UploadFileModalComponent', () => {
  let component: UploadFileModalComponent;
  let fixture: ComponentFixture<UploadFileModalComponent>;
  let facade: jest.Mocked<Pick<FileProcessingFacade, 'uploadFile' | 'deleteFile'>>;
  let uploadFileStatus$: BehaviorSubject<UploadFileStatus | null>;

  const createFile = (name: string, sizeBytes = 1024): File =>
    Object.defineProperty(new File([''], name), 'size', { value: sizeBytes });

  const createFileSelectEvent = (files: File[]): Event =>
    new CustomEvent('fileSelect', { detail: files as unknown as FileList });

  beforeEach(async () => {
    uploadFileStatus$ = new BehaviorSubject<UploadFileStatus | null>(null);

    const facadeStub = {
      uploadFileStatus$,
      uploadFile: jest.fn(),
      deleteFile: jest.fn(),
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

    it('should have showInvalidFileToast as false', () => {
      expect(component.showInvalidFileToast()).toBe(false);
    });

    it('should have empty toastErrorMessage', () => {
      expect(component.toastErrorMessage()).toBe('');
    });

    it('should expose toastDismissDelay of 5000', () => {
      expect(component.toastDismissDelay).toBe(5000);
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
      expect(component.showInvalidFileToast()).toBe(true);
      expect(component.toastErrorMessage()).toBe('Invalid file format. Please upload xlsx file format.');
      expect(component.selectedFile()).toBeNull();

      tick(5000);

      expect(component.showInvalidFileToast()).toBe(false);
    }));

    it('should show file too large error and not upload when file exceeds 100MB', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const oversizedFile = createFile('report.xlsx', 100 * 1024 * 1024 + 1);
      const event = createFileSelectEvent([oversizedFile]);

      component.onFileSelect(event);

      expect(facade.uploadFile).not.toHaveBeenCalled();
      expect(component.showInvalidFileToast()).toBe(true);
      expect(component.toastErrorMessage()).toBe('File size exceeds the 100MB limit. Please upload a smaller file.');

      tick(5000);

      expect(component.showInvalidFileToast()).toBe(false);
    }));

    it('should not auto-dismiss the toast before toastDismissDelay elapses', fakeAsync(() => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      const event = createFileSelectEvent([createFile('bad.csv')]);

      component.onFileSelect(event);
      tick(4999);

      expect(component.showInvalidFileToast()).toBe(true);

      tick(1);

      expect(component.showInvalidFileToast()).toBe(false);
    }));

    it('should accept a file exactly at the 100MB limit', () => {
      const file = createFile('report.xlsx', 100 * 1024 * 1024);
      const event = createFileSelectEvent([file]);

      component.onFileSelect(event);

      expect(facade.uploadFile).toHaveBeenCalledWith(file);
      expect(component.showInvalidFileToast()).toBe(false);
    });
  });

  describe('closeModal()', () => {
    it('should close the upload modal and clear selectedFile when status is not Done', () => {
      const mockDropzone = { reset: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });
      component.selectedFile.set(createFile('test.xlsx'));

      component.closeModal();

      expect(mockUploadModal.close).toHaveBeenCalled();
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
    it('should set selectedFile to null', () => {
      component.selectedFile.set(createFile('test.xlsx'));

      component.onCancelUpload();

      expect(component.selectedFile()).toBeNull();
    });
  });

  describe('onFileDelete()', () => {
    it('should call deleteFile with the current file name then clear selectedFile', () => {
      const file = createFile('test.xlsx');
      component.selectedFile.set(file);

      component.onFileDelete();

      expect(facade.deleteFile).toHaveBeenCalledWith('test.xlsx');
      expect(component.selectedFile()).toBeNull();
    });

    it('should call deleteFile with undefined when no file is selected', () => {
      component.onFileDelete();

      expect(facade.deleteFile).toHaveBeenCalledWith(undefined);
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
    it('should clear selectedFile, close the discard modal and close the upload modal', () => {
      const mockDiscardModal = { close: jest.fn() };
      const mockUploadModal = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#discard-upload-modal') return mockDiscardModal as any;
        if (selector === '#upload-file-modal') return mockUploadModal as any;
        return null;
      });
      component.selectedFile.set(createFile('test.xlsx'));

      component.discardChanges();

      expect(component.selectedFile()).toBeNull();
      expect(mockDiscardModal.close).toHaveBeenCalled();
      expect(mockUploadModal.close).toHaveBeenCalled();
    });
  });
});
