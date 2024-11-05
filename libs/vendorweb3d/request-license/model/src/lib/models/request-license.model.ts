export interface RequestLicense {
  companyName: string;
  companyAddress: string;
  phoneNumber: string;
  numberOfProcurementLicenses: number;
  numberOfVdcLicenses: number;
}

export type PageMode = 'form' | 'success';
