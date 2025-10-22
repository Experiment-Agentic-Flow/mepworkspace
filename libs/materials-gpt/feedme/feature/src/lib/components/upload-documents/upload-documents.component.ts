import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { DocumentType } from '@hcworkspace/materials-gpt/feedme/model';

@Component({
  selector: 'mep-upload-documents',
  templateUrl: './upload-documents.component.html',
  styleUrl: './upload-documents.component.scss',
  standalone: false,
})
export class UploadDocumentsComponent {
  @Input() isFileUploading: boolean;
  @ViewChild('fileInput') fileInput: ElementRef;

  acceptType: string = null;
  selectedDocumentType: DocumentType | null = null;
  uploadOptions = [
    {
      name: 'Invoices',
      id: DocumentType.Invoice,
      icon: '/assets/images/icons/invoices-icon.svg',
      acceptType: '.pdf,.jpeg,.jpg,.png'
    },
    {
      name: 'POs',
      id: DocumentType.PurchaseOrder,
      icon: '/assets/images/icons/pos-icon.svg',
      acceptType: '.pdf,.jpeg,.jpg,.png'
    },
    {
      name: 'Quotes',
      id: DocumentType.Quote,
      icon: '/assets/images/icons/quotes-icon.svg',
      acceptType: '.pdf,.jpeg,.jpg,.png'
    },
    {
      name: 'Catalogs',
      id: DocumentType.Catalog,
      icon: '/assets/images/icons/catalogs-icon.svg',
      acceptType: '.csv,text/csv'
    },
  ];

  constructor(private uploadsFacade: MaterialsGptUploadsFacade) {}

  onUploadOptionSelected(event: { itemData: { acceptType: string; id: DocumentType; name: string; icon: string } }): void {
    this.acceptType = event.itemData.acceptType;
    this.selectedDocumentType = event.itemData.id;
    this.fileInput.nativeElement.value = '';
    this.fileInput.nativeElement.setAttribute('accept', this.acceptType); 
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0 && this.selectedDocumentType) {
      const files: File[] = Array.from(input.files);
      this.uploadsFacade.uploadFile(files[0], this.selectedDocumentType);
      input.value = '';
    }
  }
}
