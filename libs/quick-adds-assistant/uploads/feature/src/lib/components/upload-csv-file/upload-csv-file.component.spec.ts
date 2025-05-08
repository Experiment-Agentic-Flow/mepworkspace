import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadCsvFileComponent } from './upload-csv-file.component';
import { CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { QuickAddsAssistantUploadsFacade } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { MockService } from 'ng-mocks';

describe('UploadCsvFileComponent', () => {
  let component: UploadCsvFileComponent;
  let fixture: ComponentFixture<UploadCsvFileComponent>;
  let uploadsFacade: QuickAddsAssistantUploadsFacade;

  beforeEach(async () => {
    const uploadsFacadeMock = MockService(QuickAddsAssistantUploadsFacade, {
      uploadCSVFile: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [UploadCsvFileComponent],
      providers: [{ provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacadeMock }],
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
    it('should set selectedFile when a file is selected', () => {
      const mockFile = new File(['test'], 'file.csv', { type: 'csv' });
      const event = {
        target: {
          files: [mockFile],
        },
      } as unknown as Event;

      component.onFileSelected(event);

      expect(uploadsFacade.uploadCSVFile).toHaveBeenCalledWith('file.csv');
    });
  });
});
