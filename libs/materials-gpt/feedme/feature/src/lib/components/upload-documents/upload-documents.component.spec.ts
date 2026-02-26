import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadDocumentsComponent } from './upload-documents.component';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { DxDropDownButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { SupplierNamePopupComponent } from '../supplier-name-popup/supplier-name-popup.component';

describe('UploadDocumentsComponent', () => {
  let component: UploadDocumentsComponent;
  let fixture: ComponentFixture<UploadDocumentsComponent>;
  let uploadsFacadeMock: any;

  let mockInputEl: HTMLInputElement;

  beforeEach(async () => {
    uploadsFacadeMock = {
      uploadFiles: jest.fn(),
      catalogSuppliers$: of({ items: [] }),
      getGridDataSource: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        UploadDocumentsComponent,
        SupplierNamePopupComponent,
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

  it('should remove multiple attribute when Catalog is selected', () => {
    const event = {
      itemData: {
        acceptType: '.csv,text/csv',
        id: DocumentType.Catalog,
        name: 'Catalogs',
        icon: '',
      },
    };

    component.onUploadOptionSelected(event);

    expect(component.selectedDocumentType).toBe(DocumentType.Catalog);
    expect(mockInputEl.getAttribute('multiple')).toBeNull();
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

  it('should store catalog files and open the popup', () => {
    component.selectedDocumentType = DocumentType.Catalog;

    const file = new File(['csv'], 'catalog.csv', { type: 'text/csv' });

    const event = {
      target: {
        files: [file],
        value: '',
      },
    } as any;

    component.onFileSelected(event);

    expect(component.catalogFiles.length).toBe(1);
    expect(component.showSupplierNamePopup).toBe(true);
    expect(uploadsFacadeMock.uploadFiles).not.toHaveBeenCalled();
  });

  it('should upload catalog files with supplierId and reset catalogFiles', () => {
    const file = new File(['csv'], 'catalog.csv');
    component.catalogFiles = [file];
    component.showSupplierNamePopup = true;

    component.catalogSupplierSelected('SUPPLIER123');

    expect(component.showSupplierNamePopup).toBe(false);

    expect(uploadsFacadeMock.uploadFiles).toHaveBeenCalledWith([file], DocumentType.Catalog, 'SUPPLIER123');

    expect(component.catalogFiles.length).toBe(0);
  });

  it('should simply close popup if no catalog files', () => {
    component.catalogFiles = [];
    component.showSupplierNamePopup = true;

    component.catalogSupplierSelected('ABC');

    expect(uploadsFacadeMock.uploadFiles).not.toHaveBeenCalled();
    expect(component.showSupplierNamePopup).toBe(false);
  });

  it('should close the popup', () => {
    component.showSupplierNamePopup = true;

    component.closeSupplierNamePopup();

    expect(component.showSupplierNamePopup).toBe(false);
  });
});
