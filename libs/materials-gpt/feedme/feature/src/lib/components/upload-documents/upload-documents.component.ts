import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { SupplierNamePopupComponent } from '../supplier-name-popup/supplier-name-popup.component';
import { DxDropDownButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-upload-documents',
  templateUrl: './upload-documents.component.html',
  styleUrl: './upload-documents.component.scss',
  standalone: true,
  imports: [SupplierNamePopupComponent, CommonModule, DxDropDownButtonModule],
})
export class UploadDocumentsComponent {
  @Input() areFilesUploading: boolean;
  @ViewChild('fileInput') fileInput: ElementRef;

  acceptType: string = null;
  selectedDocumentType: DocumentType | null = null;
  uploadOptions = [
    {
      name: 'Invoices',
      id: DocumentType.Invoice,
      icon: '/assets/images/icons/invoices-icon.svg',
      acceptType: '.pdf',
    },
    {
      name: 'POs',
      id: DocumentType.PurchaseOrder,
      icon: '/assets/images/icons/pos-icon.svg',
      acceptType: '.pdf',
    },
    {
      name: 'Quotes',
      id: DocumentType.Quote,
      icon: '/assets/images/icons/quotes-icon.svg',
      acceptType: '.pdf',
    },
    {
      name: 'Catalogs',
      id: DocumentType.Catalog,
      icon: '/assets/images/icons/catalogs-icon.svg',
      acceptType: '.csv,text/csv',
    },
  ];

  catalogFiles: File[] = [];
  showSupplierNamePopup = false;

  constructor(private uploadsFacade: MaterialsGptUploadsFacade) {}

  onUploadOptionSelected(event: {
    itemData: { acceptType: string; id: DocumentType; name: string; icon: string };
  }): void {
    this.acceptType = event.itemData.acceptType;
    this.selectedDocumentType = event.itemData.id;
    this.fileInput.nativeElement.value = '';
    this.fileInput.nativeElement.setAttribute('accept', this.acceptType);
    // Remove 'multiple' if Catalog type is selected, else add it
    if (this.selectedDocumentType === DocumentType.Catalog) {
      this.fileInput.nativeElement.removeAttribute('multiple');
    } else {
      this.fileInput.nativeElement.setAttribute('multiple', 'multiple');
    }
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0 && this.selectedDocumentType) {
      const files: File[] = Array.from(input.files);
      if (this.selectedDocumentType === DocumentType.Catalog) {
        this.catalogFiles = files;
        this.showSupplierNamePopup = true;
      } else {
        this.uploadsFacade.uploadFiles(files, this.selectedDocumentType);
        input.value = '';
      }
    }
  }

  catalogSupplierSelected(catalogSupplierId: string): void {
    this.showSupplierNamePopup = false;
    if (this.catalogFiles.length > 0) {
      this.uploadsFacade.uploadFiles(this.catalogFiles, DocumentType.Catalog, catalogSupplierId);
      this.catalogFiles = [];
    }
  }

  closeSupplierNamePopup(): void {
    this.showSupplierNamePopup = false;
  }
}
