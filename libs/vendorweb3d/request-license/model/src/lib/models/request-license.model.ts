export interface RequestLicense {
  companyName: string;
  companyAddress: string;
  phoneNumber: string;
  numberOfVdcLicenses: number;
}

export type PageMode = 'form' | 'success';
