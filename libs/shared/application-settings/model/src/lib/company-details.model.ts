export interface CompanyDetails {
  id?: string;
  tenant: string;
  companyName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateProvince?: string;
  postalCode?: string;
  country?: string;
  companyLogoDetails?: CompanyLogoDetails;
}

export interface CompanyLogoDetails {
  spaceId?: string;
  folderId?: string;
  fileId?: string;
  fileContent?: string; // Base64 encoded file content
  fileName?: string; // Original file name
  mimeType?: string; // MIME type of the file  
}
