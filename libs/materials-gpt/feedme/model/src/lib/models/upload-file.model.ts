export interface UploadFile {
  id: number;
  fileName: string;
  uploadedAt: Date;
  status: string;
  statusDetail?: string;
  documentType?: DocumentType;
  catalogSupplierName?: string;
}
