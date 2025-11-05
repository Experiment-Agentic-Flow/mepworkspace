import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadDocumentsComponent } from './upload-documents.component';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { MockService } from 'ng-mocks';

describe('UploadDocumentsComponent', () => {
  let component: UploadDocumentsComponent;
  let fixture: ComponentFixture<UploadDocumentsComponent>;
  let uploadsFacade: MaterialsGptUploadsFacade;

  beforeEach(async () => {
    const uploadsFacadeMock = MockService(MaterialsGptUploadsFacade, {
      uploadFiles: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [UploadDocumentsComponent],
      providers: [{ provide: MaterialsGptUploadsFacade, useValue: uploadsFacadeMock }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    uploadsFacade = TestBed.inject(MaterialsGptUploadsFacade);
    fixture = TestBed.createComponent(UploadDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onUploadOptionSelected()', () => {
    it('should set acceptType, selectedDocumentType, update file input and call click', () => {
      const clickSpy = jest.fn();
      const setAttributeSpy = jest.fn();
      const fileInputMock = {
        nativeElement: { value: '', setAttribute: setAttributeSpy, click: clickSpy },
      } as unknown as ElementRef<HTMLInputElement>;
      component.fileInput = fileInputMock;
      const event = { itemData: component.uploadOptions[3] };
      component.onUploadOptionSelected(event);
      expect(component.acceptType).toBe('.csv,text/csv');
      expect(component.selectedDocumentType).toBe(component.uploadOptions[3].id);
      expect(setAttributeSpy).toHaveBeenCalledWith('accept', '.csv,text/csv');
      expect(clickSpy).toHaveBeenCalled();
    });
  });

  describe('onFileSelected', () => {
    it('should call uploadFiles with correct args when a file is selected and document type is set', () => {
      const mockFile = [new File(['test'], 'file.csv', { type: 'csv' })];
      component.selectedDocumentType = component.uploadOptions[3].id;
      const event = {
        target: {
          files: mockFile,
          value: '',
        },
      } as any;
      component.onFileSelected(event);
      expect(uploadsFacade.uploadFiles).toHaveBeenCalledWith(mockFile, component.uploadOptions[3].id);
    });

    it('should not call uploadFile if no file is selected', () => {
      component.selectedDocumentType = component.uploadOptions[0].id;
      const event = {
        target: {
          files: [],
          value: '',
        },
      } as any;
      component.onFileSelected(event);
      expect(uploadsFacade.uploadFiles).not.toHaveBeenCalled();
    });

    it('should not call uploadFiles if selectedDocumentType is null', () => {
      component.selectedDocumentType = null;
      const mockFile = new File(['test'], 'file.csv', { type: 'csv' });
      const event = {
        target: {
          files: [mockFile],
          value: '',
        },
      } as any;
      component.onFileSelected(event);
      expect(uploadsFacade.uploadFiles).not.toHaveBeenCalled();
    });

    it('should not throw if event.target.files is undefined', () => {
      component.selectedDocumentType = component.uploadOptions[0].id;
      const event = {
        target: {},
      } as any;
      expect(() => component.onFileSelected(event)).not.toThrow();
      expect(uploadsFacade.uploadFiles).not.toHaveBeenCalled();
    });
  });
});
