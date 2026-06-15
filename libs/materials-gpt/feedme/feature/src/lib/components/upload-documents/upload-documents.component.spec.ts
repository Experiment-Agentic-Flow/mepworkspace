import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadDocumentsComponent } from './upload-documents.component';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { DxDropDownButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';

describe('UploadDocumentsComponent', () => {
  let component: UploadDocumentsComponent;
  let fixture: ComponentFixture<UploadDocumentsComponent>;
  let uploadsFacadeMock: any;

  let mockInputEl: HTMLInputElement;

  beforeEach(async () => {
    uploadsFacadeMock = {
      uploadFiles: jest.fn(),
      getGridDataSource: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        UploadDocumentsComponent,
        CommonModule,
        DxDropDownButtonModule
      ],
      providers: [{ provide: MaterialsGptUploadsFacade, useValue: uploadsFacadeMock },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadDocumentsComponent);
    component = fixture.componentInstance;

    // mock file input
    mockInputEl = document.createElement('input');
    mockInputEl.type = 'file';
    component.fileInput = new ElementRef(mockInputEl);

    fixture.detectChanges();
  });

  it('should set acceptType, selectedDocumentType, reset input and update attributes', () => {
    const clickSpy = jest.spyOn(mockInputEl, 'click');
    component.fileInput = new ElementRef(mockInputEl);
    fixture.detectChanges();

    const event = {
      itemData: {
        acceptType: '.pdf',
        id: DocumentType.Invoice,
        name: 'Invoices',
        icon: '',
      },
    };

    component.onUploadOptionSelected(event);

    expect(component.acceptType).toBe('.pdf');
    expect(component.selectedDocumentType).toBe(DocumentType.Invoice);
    expect(mockInputEl.value).toBe('');

    expect(mockInputEl.getAttribute('accept')).toBe('.pdf');
    expect(mockInputEl.getAttribute('multiple')).toBe('multiple'); // invoices allow multiple

    expect(clickSpy).toHaveBeenCalled();
  });

  it('should upload non-catalog files immediately', () => {
    component.selectedDocumentType = DocumentType.Invoice;

    const file = new File(['content'], 'invoice.pdf', { type: 'application/pdf' });

    const event = {
      target: {
        files: [file],
        value: '',
      },
    } as any;

    component.onFileSelected(event);

    expect(uploadsFacadeMock.uploadFiles).toHaveBeenCalledWith([file], DocumentType.Invoice);
  });

  it('should not upload when selectedDocumentType is not set', () => {
    uploadsFacadeMock.uploadFiles.mockClear();
    component.selectedDocumentType = null;

    const file = new File(['content'], 'invoice.pdf', { type: 'application/pdf' });

    const event = {
      target: {
        files: [file],
        value: '',
      },
    } as any;

    component.onFileSelected(event);

    expect(uploadsFacadeMock.uploadFiles).not.toHaveBeenCalled();
  });
});
