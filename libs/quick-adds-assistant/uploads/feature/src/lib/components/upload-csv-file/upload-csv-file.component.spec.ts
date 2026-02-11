import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadCsvFileComponent } from './upload-csv-file.component';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef, provideZoneChangeDetection } from '@angular/core';
import { QuickAddsAssistantUploadsFacade } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { MockService } from 'ng-mocks';

describe('UploadCsvFileComponent', () => {
  let component: UploadCsvFileComponent;
  let fixture: ComponentFixture<UploadCsvFileComponent>;
  let uploadsFacade: QuickAddsAssistantUploadsFacade;

  beforeEach(async () => {
    const uploadsFacadeMock = MockService(QuickAddsAssistantUploadsFacade, {
      uploadFile: jest.fn(),
      uploadResult: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [UploadCsvFileComponent],
      providers: [{ provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacadeMock },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    uploadsFacade = TestBed.inject(QuickAddsAssistantUploadsFacade);
    fixture = TestBed.createComponent(UploadCsvFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onUploadClick()', () => {
    it('should call click on file input element', () => {
      const component = fixture.componentInstance;
      const clickSpy = jest.fn();
    
      component.fileInput = {
        nativeElement: { click: clickSpy }
      } as unknown as ElementRef<HTMLInputElement>;
    
      component.onUploadClick();
    
      expect(clickSpy).toHaveBeenCalled();
    });
    
  });

  describe('onFileSelected', () => {
    it('should call uploadFile when a file is selected', () => {
      const mockFile = new File(['test'], 'file.csv', { type: 'csv' });
      const event = {
        target: {
          files: [mockFile],
        },
      } as unknown as Event;

      component.onFileSelected(event);
      expect(uploadsFacade.uploadFile).toHaveBeenCalledWith(mockFile);
    });

    it('should set showModelDataSetPopup true if allowMultiple is true', () => {
      const file1 = new File(['a'], 'a.csv');
      const file2 = new File(['b'], 'b.csv');
      const event = {
        target: {
          files: [file1, file2],
        },
      } as unknown as Event;
      component.allowMultiple = true;
      component.onFileSelected(event);
      expect(component.showModelDataSetPopup).toBe(true);
    });

    it('should not call uploadFile if no file is selected', () => {
      const event = {
        target: {
          files: [],
        },
      } as unknown as Event;
      component.onFileSelected(event);
      expect(uploadsFacade.uploadFile).not.toHaveBeenCalled();
    });

    it('should call uploadFile with the first file if multiple files are selected', () => {
      const file1 = new File(['a'], 'a.csv');
      const file2 = new File(['b'], 'b.csv');
      const event = {
        target: {
          files: [file1, file2],
        },
      } as unknown as Event;
      component.onFileSelected(event);
      expect(uploadsFacade.uploadFile).toHaveBeenCalledWith(file1);
    });

    it('should not throw if event.target.files is undefined', () => {
      const event = {
        target: {}
      } as unknown as Event;
      expect(() => component.onFileSelected(event)).not.toThrow();
      expect(uploadsFacade.uploadFile).not.toHaveBeenCalled();
    });
  });

  describe('setModelDataSetChoice', () => {
    it('should set isTrainingData, hide popup, and call uploadResult with files and choice', () => {
      const files = [new File(['a'], 'a.csv'), new File(['b'], 'b.csv')];
      component.files = files;
      component.showModelDataSetPopup = true;
      const uploadResultSpy = jest.spyOn(uploadsFacade, 'uploadResult');

      component.setModelDataSetChoice(true);
      expect(component.isTrainingData).toBe(true);
      expect(component.showModelDataSetPopup).toBe(false);
      expect(uploadResultSpy).toHaveBeenCalledWith(files, true);

      component.setModelDataSetChoice(false);
      expect(component.isTrainingData).toBe(false);
      expect(component.showModelDataSetPopup).toBe(false);
      expect(uploadResultSpy).toHaveBeenCalledWith(files, false);
    });
  });
});
