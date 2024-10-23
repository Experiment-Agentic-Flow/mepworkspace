export interface RequestLicense {
  companyName: string;
  companyAddress: string;
  phoneNumber: string;
  numberOfProcurementLicenses: string;
  numberOfVdcLicenses: string;
}

export type PageMode = 'form' | 'success';
