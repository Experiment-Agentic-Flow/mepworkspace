import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { UploadFileModalComponent } from './upload-file-modal.component';

describe('UploadFileModalComponent', () => {
  let component: UploadFileModalComponent;
  let fixture: ComponentFixture<UploadFileModalComponent>;
  let facade: jest.Mocked<Pick<FileProcessingFacade, 'uploadFile' | 'deleteFile'>>;

  beforeEach(async () => {
    const facadeStub = {
      uploadFileStatus$: of(null),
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

  describe('openModal()', () => {
    it('should reset the dropzone, clear selectedFile and open the modal', () => {
      const mockDropzone = { reset: jest.fn() };
      const mockDialog = { showModal: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockDialog as any;
        return null;
      });
      component.selectedFile = new File([''], 'test.csv');

      component.openModal();

      expect(mockDropzone.reset).toHaveBeenCalled();
      expect(component.selectedFile).toBeNull();
      expect(mockDialog.showModal).toHaveBeenCalled();
    });
  });

  describe('onFileSelect()', () => {
    it('should set selectedFile and call uploadFile when a file is provided', () => {
      const file = new File(['content'], 'test.csv');
      const event = { detail: [file] } as unknown as CustomEvent<FileList>;

      component.onFileSelect(event);

      expect(component.selectedFile).toBe(file);
      expect(facade.uploadFile).toHaveBeenCalledWith(file);
    });

    it('should set selectedFile to null when detail is null', () => {
      const event = { detail: null } as unknown as CustomEvent<FileList>;

      component.onFileSelect(event);

      expect(component.selectedFile).toBeNull();
      expect(facade.uploadFile).not.toHaveBeenCalled();
    });

    it('should set selectedFile to null when the file list is empty', () => {
      const event = { detail: [] } as unknown as CustomEvent<FileList>;

      component.onFileSelect(event);

      expect(component.selectedFile).toBeNull();
      expect(facade.uploadFile).not.toHaveBeenCalled();
    });
  });

  describe('closeModal()', () => {
    it('should close the modal, reset the dropzone and clear selectedFile', () => {
      const mockDropzone = { reset: jest.fn() };
      const mockDialog = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
        if (selector === '#file-upload-dropzone') return mockDropzone as any;
        if (selector === '#upload-file-modal') return mockDialog as any;
        return null;
      });
      component.selectedFile = new File([''], 'test.csv');

      component.closeModal();

      expect(mockDialog.close).toHaveBeenCalled();
      expect(mockDropzone.reset).toHaveBeenCalled();
      expect(component.selectedFile).toBeNull();
    });
  });

  describe('clearFileDropzone()', () => {
    it('should reset the dropzone element and set selectedFile to null', () => {
      const mockDropzone = { reset: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropzone as any);
      component.selectedFile = new File([''], 'test.csv');

      component.clearFileDropzone();

      expect(mockDropzone.reset).toHaveBeenCalled();
      expect(component.selectedFile).toBeNull();
    });
  });

  describe('onCancelUpload()', () => {
    it('should set selectedFile to null', () => {
      component.selectedFile = new File([''], 'test.csv');

      component.onCancelUpload();

      expect(component.selectedFile).toBeNull();
    });
  });

  describe('onFileDelete()', () => {
    it('should set selectedFile to null and call deleteFile', () => {
      component.selectedFile = new File([''], 'test.csv');

      component.onFileDelete();

      expect(component.selectedFile).toBeNull();
      expect(facade.deleteFile).toHaveBeenCalledWith(undefined);
    });
  });
});
