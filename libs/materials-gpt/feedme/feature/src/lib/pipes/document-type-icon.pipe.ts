import { Pipe, PipeTransform } from '@angular/core';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';

@Pipe({
  name: 'documentTypeIcon',
  standalone: true,
})
export class DocumentTypeIconPipe implements PipeTransform {
  transform(type: string): string | null {
    switch (type) {
      case DocumentType.Invoice:
        return '/assets/images/icons/invoices-grid-icon.svg';
      case DocumentType.PurchaseOrder:
        return '/assets/images/icons/pos-grid-icon.svg';
      case DocumentType.Quote:
        return '/assets/images/icons/quotes-grid-icon.svg';
      case DocumentType.Catalog:
        return '/assets/images/icons/catalogs-grid-icon.svg';
      default:
        return null;
    }
  }
}