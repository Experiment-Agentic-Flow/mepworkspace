import { DocumentTypeIconPipe } from './document-type-icon.pipe';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';

describe('DocumentTypeIconPipe', () => {
  let pipe: DocumentTypeIconPipe;

  beforeEach(() => {
    pipe = new DocumentTypeIconPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return correct icon for "Invoice"', () => {
    expect(pipe.transform(DocumentType.Invoice)).toBe('/assets/images/icons/invoices-grid-icon.svg');
  });

  it('should return correct icon for "PurchaseOrder"', () => {
    expect(pipe.transform(DocumentType.PurchaseOrder)).toBe('/assets/images/icons/pos-grid-icon.svg');
  });

  it('should return correct icon for "Quote"', () => {
    expect(pipe.transform(DocumentType.Quote)).toBe('/assets/images/icons/quotes-grid-icon.svg');
  });

  it('should return correct icon for "Catalog"', () => {
    expect(pipe.transform(DocumentType.Catalog)).toBe('/assets/images/icons/catalogs-grid-icon.svg');
  });

  it('should return null for empty string', () => {
    expect(pipe.transform('')).toBeNull();
  });

  it('should return null for null input', () => {
    expect(pipe.transform(null)).toBeNull();
  });
});
